// The relay: when MARKETING_GOOGLE_RELAY is set, a Google call goes to
// `<relay base>/<google-host>/<path>` instead, and no key is read or
// sent by this package. The owner's relay adds the key on its side
// (the session's network supplies it), so an unset base means today's
// behaviour exactly. The base is configuration; none is written here.
export const RELAY_ENV = "MARKETING_GOOGLE_RELAY";

/** The relay base from the environment, without a trailing slash, or
 * undefined when unset. A value that is not an https address throws:
 * a bad setting must not quietly send calls straight to Google. */
export function relayBase(
  env: Record<string, string | undefined> = process.env,
): string | undefined {
  const v = env[RELAY_ENV]?.trim();
  if (!v) return undefined;
  let u: URL;
  try { u = new URL(v); } catch {
    throw new Error(`${RELAY_ENV} is not an address`);
  }
  if (u.protocol !== "https:" || u.search !== "" || u.hash !== "") {
    throw new Error(`${RELAY_ENV} must be an https address with no query`);
  }
  return v.replace(/\/+$/, "");
}

/** The relay address of a Google address: the base, the Google host,
 * then the path and query unchanged. */
export function viaRelay(base: string, url: string): string {
  const u = new URL(url);
  return `${base}/${u.host}${u.pathname}${u.search}`;
}
