"use client";

import { useState, useEffect, Suspense, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Lock, Eye, EyeOff, Loader2, CheckCircle2, ShieldAlert, ArrowLeft, KeyRound } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  // Lifecycle States: "checking" | "ready" | "invalid_link" | "success"
  const [pageState, setPageState] = useState<"checking" | "ready" | "invalid_link" | "success">("checking");
  const [statusMessage, setStatusMessage] = useState("");

  // Form State
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [countdown, setCountdown] = useState(3);

  useEffect(() => {
    let isMounted = true;
    const supabase = createClient();

    const verifyRecoverySession = async () => {
      // 1. Check for error parameters in URL (e.g. from Supabase auth verify redirect)
      const errorParam = searchParams.get("error");
      const errorDesc = searchParams.get("error_description");
      if (errorParam) {
        if (isMounted) {
          setStatusMessage(errorDesc || "The password reset link is invalid or has expired.");
          setPageState("invalid_link");
        }
        return;
      }

      // 2. Check for PKCE code in query parameters
      const code = searchParams.get("code");
      if (code) {
        const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
        if (exchangeError) {
          if (isMounted) {
            setStatusMessage(exchangeError.message || "Invalid or expired recovery code.");
            setPageState("invalid_link");
          }
          return;
        }

        // Code exchanged successfully into a valid recovery session
        if (isMounted) {
          setPageState("ready");
        }
        return;
      }

      // 3. Check for existing active recovery session (verified with Auth server)
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        if (isMounted) {
          setPageState("ready");
        }
        return;
      }

      // 4. Listen for auth state change (in case implicit hash tokens are still processing)
      const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
        if (!isMounted) return;
        if (event === "PASSWORD_RECOVERY" || (session && event === "SIGNED_IN")) {
          setPageState("ready");
        }
      });

      // 5. If after a brief delay no valid session was detected, mark as invalid
      const timer = setTimeout(async () => {
        if (!isMounted) return;
        const { data: { user: currentUser } } = await supabase.auth.getUser();
        if (!currentUser) {
          setPageState("invalid_link");
          setStatusMessage("No active password recovery session found. Please request a new reset link.");
        }
      }, 1500);

      return () => {
        subscription.unsubscribe();
        clearTimeout(timer);
      };
    };

    verifyRecoverySession();

    return () => {
      isMounted = false;
    };
  }, [searchParams]);

  // Handle countdown on success
  useEffect(() => {
    if (pageState !== "success") return;
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          startTransition(() => {
            router.push("/admin");
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [pageState, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (newPassword.length < 8) {
      setFormError("Password must be at least 8 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setFormError("Passwords do not match. Please re-enter.");
      return;
    }

    setIsSubmitting(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        setFormError(error.message || "Failed to update password. Please try again.");
        setIsSubmitting(false);
        return;
      }

      // Sign out the temporary recovery session so the admin can authenticate cleanly
      await supabase.auth.signOut();
      setPageState("success");
    } catch {
      setFormError("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md relative z-10">
      {/* Brand Header */}
      <div className="flex flex-col items-center text-center mb-8 space-y-3">
        <div className="w-16 h-16 rounded-2xl bg-white border border-border flex items-center justify-center p-2 shadow-xs">
          <Image
            src="/images/logo.png"
            alt="Priya Foot Wear"
            width={120}
            height={80}
            className="w-auto h-auto max-h-12 object-contain"
          />
        </div>
        <div className="space-y-1">
          <span className="text-[10px] font-bold tracking-[0.25em] uppercase text-muted-foreground">
            Administrator Security
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold tracking-tight text-foreground">
            {pageState === "success" ? "Password Updated" : "Reset Password"}
          </h1>
          <p className="text-xs text-muted-foreground font-medium max-w-sm">
            {pageState === "success"
              ? "Your administrator credentials have been successfully updated."
              : pageState === "invalid_link"
              ? "The recovery link could not be verified."
              : "Choose a new secure password for your administrator account."}
          </p>
        </div>
      </div>

      {/* Card Body */}
      <div className="bg-card border border-border/80 rounded-2xl p-7 sm:p-9 shadow-xs relative overflow-hidden">
        {/* State 1: Checking Session */}
        {pageState === "checking" && (
          <div className="py-12 flex flex-col items-center justify-center space-y-4 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-foreground" />
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Verifying recovery authorization...
            </p>
          </div>
        )}

        {/* State 2: Invalid or Expired Link */}
        {pageState === "invalid_link" && (
          <div className="space-y-6">
            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-500/20 text-red-700 dark:text-red-300 text-xs font-medium space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm">
                <ShieldAlert className="h-4.5 w-4.5 text-red-600 dark:text-red-400 shrink-0" />
                <span>Link Invalid or Expired</span>
              </div>
              <p className="leading-relaxed">
                {statusMessage ||
                  "This password reset link is invalid, has expired, or has already been used. For your security, recovery links can only be used once."}
              </p>
            </div>

            <div className="pt-2 flex flex-col gap-3">
              <Link
                href="/admin/forgot-password"
                className="w-full py-3.5 rounded-xl bg-foreground hover:bg-foreground/90 text-background font-semibold text-xs uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 text-center shadow-xs cursor-pointer"
              >
                Request a New Reset Link
              </Link>
              <Link
                href="/admin"
                className="w-full py-3.5 rounded-xl border border-border text-foreground font-semibold text-xs uppercase tracking-wider hover:bg-secondary transition-all duration-200 text-center cursor-pointer"
              >
                Back to Admin Login
              </Link>
            </div>
          </div>
        )}

        {/* State 3: Ready — Password Form */}
        {pageState === "ready" && (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* New Password */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-foreground block">
                New Security Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-muted-foreground">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="Minimum 8 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full pl-11 pr-11 py-3 bg-secondary/40 border border-border rounded-xl text-sm placeholder-muted-foreground focus:outline-none focus:border-foreground focus:ring-1 focus:ring-foreground text-foreground transition-all duration-200 font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-muted-foreground hover:text-foreground transition-colors duration-200 cursor-pointer"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Confirm New Password */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-foreground block">
                Confirm New Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-muted-foreground">
                  <KeyRound className="h-4 w-4" />
                </div>
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-11 pr-11 py-3 bg-secondary/40 border border-border rounded-xl text-sm placeholder-muted-foreground focus:outline-none focus:border-foreground focus:ring-1 focus:ring-foreground text-foreground transition-all duration-200 font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-muted-foreground hover:text-foreground transition-colors duration-200 cursor-pointer"
                  aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Password Validation Hints */}
            <div className="p-3 rounded-xl bg-secondary/60 border border-border text-[11px] space-y-1.5 text-muted-foreground">
              <div className={`flex items-center gap-1.5 ${newPassword.length >= 8 ? "text-[#2E7D32] font-semibold" : ""}`}>
                <div className={`w-1.5 h-1.5 rounded-full ${newPassword.length >= 8 ? "bg-[#2E7D32]" : "bg-neutral-400"}`} />
                <span>At least 8 characters in length</span>
              </div>
              <div className={`flex items-center gap-1.5 ${newPassword && confirmPassword && newPassword === confirmPassword ? "text-[#2E7D32] font-semibold" : ""}`}>
                <div className={`w-1.5 h-1.5 rounded-full ${newPassword && confirmPassword && newPassword === confirmPassword ? "bg-[#2E7D32]" : "bg-neutral-400"}`} />
                <span>Passwords match</span>
              </div>
            </div>

            {formError && (
              <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting || newPassword.length < 8 || newPassword !== confirmPassword}
              className="w-full py-3.5 rounded-xl bg-foreground hover:bg-foreground/90 text-background font-semibold text-xs uppercase tracking-wider transition-all duration-200 shadow-xs active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating Password...
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  Set New Password
                </>
              )}
            </button>
          </form>
        )}

        {/* State 4: Success */}
        {pageState === "success" && (
          <div className="space-y-6 text-center">
            <div className="w-14 h-14 rounded-full bg-[#EAF5EC] border border-[#2E7D32]/30 flex items-center justify-center mx-auto text-[#2E7D32]">
              <CheckCircle2 className="h-7 w-7" />
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-serif font-bold text-foreground">Password Reset Complete</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Your new administrator password has been saved. You can now use your updated password to sign in.
              </p>
              <p className="text-xs font-semibold text-foreground pt-2">
                Redirecting to login in {countdown}s...
              </p>
            </div>

            <Link
              href="/admin"
              className="w-full py-3.5 rounded-xl bg-foreground hover:bg-foreground/90 text-background font-semibold text-xs uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 text-center shadow-xs cursor-pointer"
            >
              Sign In to Console
            </Link>
          </div>
        )}
      </div>

      {/* Footer Back Link */}
      <div className="flex justify-center mt-6">
        <Link
          href="/admin"
          className="text-muted-foreground hover:text-foreground text-xs font-semibold transition-colors duration-200 flex items-center gap-1.5"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Admin Login
        </Link>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-4 py-12">
      <Suspense
        fallback={
          <div className="w-full max-w-md p-8 bg-card border border-border rounded-2xl flex flex-col items-center justify-center space-y-4">
            <Loader2 className="h-8 w-8 animate-spin text-foreground" />
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Loading recovery console...
            </p>
          </div>
        }
      >
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
