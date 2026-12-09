/**
 * Post-login redirect target from ?next=, limited to this site.
 * Parsed with URL (not prefix checks) because browsers drop tabs/newlines:
 * "/\t/evil.com" passes a startsWith("/") test but resolves to https://evil.com.
 */
export function safeNextUrl(rawNext: string | null, origin: string, fallback = "/dashboard"): string {
  if (!rawNext) return fallback;
  try {
    const url = new URL(rawNext, origin);
    return url.origin === origin ? url.pathname + url.search + url.hash : fallback;
  } catch {
    return fallback;
  }
}
