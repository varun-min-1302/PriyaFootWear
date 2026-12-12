const ALLOWED_AUTH_REDIRECT_PATHS = new Set<string>([
  "/admin",
  "/admin/reset-password",
]);

export const DEFAULT_AUTH_REDIRECT_PATH = "/admin/reset-password";

/**
 * Strictly validates an authentication callback `next` query parameter against
 * an explicit internal path allowlist. Rejects external URLs, protocol-relative
 * URLs (`//`), backslash tricks, encoded bypass attempts, and unknown paths.
 */
export function sanitizeAuthRedirectPath(nextParam: string | null | undefined): string {
  if (!nextParam || typeof nextParam !== "string") {
    return DEFAULT_AUTH_REDIRECT_PATH;
  }

  const trimmed = nextParam.trim();
  if (!trimmed) {
    return DEFAULT_AUTH_REDIRECT_PATH;
  }

  // Decode once safely to detect encoded bypass payloads such as %2f%2fevil.com or %5c
  let decoded = trimmed;
  try {
    decoded = decodeURIComponent(trimmed);
  } catch {
    return DEFAULT_AUTH_REDIRECT_PATH;
  }

  // Reject any control chars, backslashes, protocol schemes, or protocol-relative prefixes
  if (
    /[\0-\x1f\x7f\\]/.test(trimmed) ||
    /[\0-\x1f\x7f\\]/.test(decoded) ||
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    decoded.startsWith("//") ||
    trimmed.includes("://") ||
    decoded.includes("://")
  ) {
    return DEFAULT_AUTH_REDIRECT_PATH;
  }

  // Only permit exact allowlisted internal destinations
  if (ALLOWED_AUTH_REDIRECT_PATHS.has(trimmed)) {
    return trimmed;
  }

  return DEFAULT_AUTH_REDIRECT_PATH;
}
