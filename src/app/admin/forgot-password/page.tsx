"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Mail, ArrowLeft, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [emailInput, setEmailInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage("");

    const trimmed = emailInput.trim();
    if (!trimmed) {
      setIsLoading(false);
      return;
    }

    // Support both direct email and 10-digit registered admin phone number
    const targetEmail = trimmed.includes("@")
      ? trimmed.toLowerCase()
      : `${trimmed.replace(/\D/g, "")}@admin.com`;

    try {
      const supabase = createClient();
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const redirectTo = `${origin}/admin/reset-password`;

      const { error } = await supabase.auth.resetPasswordForEmail(targetEmail, {
        redirectTo,
      });

      // Handle genuine rate limit issues (e.g. status 429)
      if (error && (error.status === 429 || error.message.toLowerCase().includes("rate limit") || error.message.toLowerCase().includes("seconds"))) {
        setErrorMessage("Too many requests. Please wait a minute before requesting another reset link.");
        setIsLoading(false);
        return;
      }

      // Security requirement: Never reveal whether an email exists in the database
      // Always show standard confirmation to prevent email enumeration
      setSubmitted(true);
    } catch {
      // In case of unexpected network failure, still show the generic confirmation or friendly error
      setSubmitted(true);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-4 py-12">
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
              Staff Security Recovery
            </span>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold tracking-tight text-foreground">
              Forgot Password
            </h1>
            <p className="text-xs text-muted-foreground font-medium max-w-sm">
              Enter your registered administrator email address to receive password reset instructions.
            </p>
          </div>
        </div>

        {/* Card Form */}
        <div className="bg-card border border-border/80 rounded-2xl p-7 sm:p-9 shadow-xs relative overflow-hidden">
          {submitted ? (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-[#EAF5EC] border border-[#2E7D32]/20 text-[#2E7D32] text-xs font-medium space-y-2">
                <div className="flex items-center gap-2 font-bold text-sm text-[#2E7D32]">
                  <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
                  <span>Check Your Inbox</span>
                </div>
                <p className="leading-relaxed">
                  If an administrator account is associated with this email address, password reset instructions have been dispatched.
                </p>
                <p className="text-[11px] text-muted-foreground pt-1">
                  Please check your inbox and spam folder. The recovery link will expire shortly for security.
                </p>
              </div>

              <div className="pt-2 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setEmailInput("");
                    setErrorMessage("");
                  }}
                  className="w-full py-3.5 rounded-xl border border-border text-foreground font-semibold text-xs uppercase tracking-wider hover:bg-secondary transition-all duration-200 cursor-pointer"
                >
                  Try Another Email
                </button>
                <Link
                  href="/admin"
                  className="w-full py-3.5 rounded-xl bg-foreground hover:bg-foreground/90 text-background font-semibold text-xs uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 text-center cursor-pointer shadow-xs"
                >
                  Return to Admin Login
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label htmlFor="email" className="text-xs font-semibold text-foreground block">
                  Registered Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-muted-foreground">
                    <Mail className="h-4 w-4" />
                  </div>
                  <input
                    id="email"
                    type="text"
                    required
                    autoFocus
                    placeholder="admin@example.com or 10-digit number"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-secondary/40 border border-border rounded-xl text-sm placeholder-muted-foreground focus:outline-none focus:border-foreground focus:ring-1 focus:ring-foreground text-foreground transition-all duration-200 font-medium"
                  />
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Instructions will be delivered with a secure single-use recovery link.
                </p>
              </div>

              {errorMessage && (
                <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 rounded-xl bg-foreground hover:bg-foreground/90 text-background font-semibold text-xs uppercase tracking-wider transition-all duration-200 shadow-xs active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending Reset Link...
                  </>
                ) : (
                  <>
                    <Mail className="h-4 w-4" />
                    Send Reset Instructions
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Back navigation */}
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
    </div>
  );
}
