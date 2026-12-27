/**
 * Restricts a post-login redirect target to a safe same-origin relative path.
 */
export function sanitizeCallbackUrl(rawCallback: unknown): string {
  const candidate = Array.isArray(rawCallback) ? rawCallback[0] : rawCallback;
  return typeof candidate === "string" &&
    candidate.startsWith("/") &&
    !candidate.startsWith("//") &&
    !candidate.startsWith("/\\")
    ? candidate
    : "/";
}
