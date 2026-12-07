/** A place inside this application: one "/" at the start, never "//"
 * (which a browser reads as another site) and no backslash. */
export function safePath(p: string | null | undefined,
  fallback = "/"): string {
  if (typeof p !== "string" || !p.startsWith("/") || p.startsWith("//")
    || p.includes("\\") || /[\u0000-\u001f]/.test(p)) return fallback;
  return p;
}
