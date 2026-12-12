import { createClient } from "@/lib/supabase/server";
import { sanitizeAuthRedirectPath } from "@/lib/security/redirectValidation";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const safeNext = sanitizeAuthRedirectPath(requestUrl.searchParams.get("next"));

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL(safeNext, requestUrl.origin));
    }
  }

  // Redirect to reset-password with invalid_link error if exchange fails or no code
  return NextResponse.redirect(
    new URL("/admin/reset-password?error=invalid_link", requestUrl.origin)
  );
}
