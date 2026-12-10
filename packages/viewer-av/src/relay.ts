// The Gemini relay: when MARKETING_GEMINI_RELAY is set, every Gemini
// address goes to `<relay base>/<google-host>/<path>`, and this
// package reads and sends no key. The owner's relay supplies the key
// header, so an unset base means today's behaviour exactly. The base
// is configuration only; none is written into the repository.
export const GEMINI_RELAY_ENV = "MARKETING_GEMINI_RELAY";

/** The relay base from the environment, without a trailing slash, or
 * undefined when unset. A value that is not an https address throws:
 * a bad setting must not quietly send films straight to Google. */
export function geminiRelay(
  env: Record<string, string | undefined> = process.env,
): string | undefined {
  const v = env[GEMINI_RELAY_ENV]?.trim();
  if (!v) return undefined;
  let u: URL;
  try { u = new URL(v); } catch {
    throw new Error(`${GEMINI_RELAY_ENV} is not an address`);
  }
  if (u.protocol !== "https:" || u.search !== "" || u.hash !== "") {
    throw new Error(`${GEMINI_RELAY_ENV} must be an https address `
      + "with no query");
  }
  return v.replace(/\/+$/, "");
}

/** The relay address of a Google address: the base, the Google host,
 * then the path and query unchanged. */
export function viaRelay(base: string, url: string): string {
  const u = new URL(url);
  return `${base}/${u.host}${u.pathname}${u.search}`;
}
