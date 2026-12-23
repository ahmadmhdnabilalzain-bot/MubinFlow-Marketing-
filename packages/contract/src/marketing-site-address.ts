// Which addresses `site_look` may open. Pure, so the host and the
// browser package judge by the same rule: only http and https, never
// a private, local or reserved address, only the client's own site or
// a link the client gave at intake, nothing with a name or password.

/** True when an IPv4 address (dotted, four numbers) is not a public
 * one: private, loopback, link-local, shared, test, multicast or
 * reserved. */
export function marketingSiteV4Private(ip: string): boolean {
  const p = ip.split(".").map(Number);
  if (p.length !== 4 || p.some((n) => !Number.isInteger(n) || n < 0
    || n > 255)) return true;
  const [a, b, c] = p as [number, number, number];
  return a === 0 || a === 10 || a === 127 || a >= 224
    || (a === 100 && b >= 64 && b <= 127)
    || (a === 169 && b === 254)
    || (a === 172 && b >= 16 && b <= 31)
    || (a === 192 && b === 0 && (c === 0 || c === 2))
    || (a === 192 && b === 168) || (a === 192 && b === 88 && c === 99)
    || (a === 198 && (b === 18 || b === 19))
    || (a === 198 && b === 51 && c === 100)
    || (a === 203 && b === 0 && c === 113);
}

/** The eight 16-bit groups of an IPv6 address, or null if it is not
 * one. An IPv4 tail is read as two groups. */
function groupsOf(ip: string): number[] | null {
  let s = ip.toLowerCase().replace(/^\[|\]$/g, "").split("%")[0] ?? "";
  const tail = /(\d+\.\d+\.\d+\.\d+)$/.exec(s);
  if (tail) {
    const q = tail[1]!.split(".").map(Number);
    if (q.length !== 4 || q.some((n) => n > 255)) return null;
    const hex = (q[0]! * 256 + q[1]!).toString(16) + ":"
      + (q[2]! * 256 + q[3]!).toString(16);
    s = s.slice(0, s.length - tail[1]!.length) + hex;
  }
  const halves = s.split("::");
  if (halves.length > 2) return null;
  const part = (x: string) => x === "" ? [] : x.split(":");
  const head = part(halves[0]!);
  const rest = halves.length === 2 ? part(halves[1]!) : [];
  const gap = 8 - head.length - rest.length;
  if (halves.length === 1 ? head.length !== 8 : gap < 1) return null;
  const all = [...head, ...Array(halves.length === 2 ? gap : 0)
    .fill("0"), ...rest];
  const nums = all.map((g) => /^[0-9a-f]{1,4}$/.test(g)
    ? parseInt(g, 16) : -1);
  return nums.length === 8 && nums.every((n) => n >= 0) ? nums : null;
}

const v4Of = (hi: number, lo: number) =>
  `${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`;

/** True when an IPv6 address is not a public one. Addresses that
 * carry an IPv4 one (mapped, NAT64, 6to4) are judged by it. */
export function marketingSiteV6Private(ip: string): boolean {
  const g = groupsOf(ip);
  if (!g) return true;
  const a = g[0]!, b = g[1]!, c = g[2]!, f = g[5]!;
  const zeros = g.slice(0, 5).every((n) => n === 0);
  if (zeros && (f === 0xffff || f === 0)) {
    return marketingSiteV4Private(v4Of(g[6]!, g[7]!));
  }
  if (a === 0x64 && b === 0xff9b) return marketingSiteV4Private(
    v4Of(g[6]!, g[7]!));
  if (a === 0x2002) return marketingSiteV4Private(v4Of(b, c));
  return g.every((n) => n === 0) || (a & 0xfe00) === 0xfc00
    || (a & 0xffc0) === 0xfe80 || (a & 0xffc0) === 0xfec0
    || (a & 0xff00) === 0xff00 || (a === 0x100 && b === 0)
    || (a === 0x2001 && (b === 0x0db8 || b === 0)) || a < 0x2000
    || a >= 0x4000;
}

/** True when an address in text form is not a public one. */
export function marketingSiteIpPrivate(ip: string): boolean {
  return ip.includes(":") ? marketingSiteV6Private(ip)
    : marketingSiteV4Private(ip);
}

const LOCAL_END = [".localhost", ".local", ".internal", ".lan", ".home",
  ".corp", ".intranet", ".localdomain", ".home.arpa", ".arpa"];

function ipLiteral(host: string): string | null {
  if (host.startsWith("[")) return host.slice(1, -1);
  return /^\d+\.\d+\.\d+\.\d+$/.test(host) ? host : null;
}

/** What the rule says of one address. A refusal gives its reason. */
export type MarketingSiteAddress =
  | { ok: true; url: string; host: string }
  | { ok: false; why: string };

/** Whether an address may be opened at all, whatever the site: a
 * plain http(s) address of a public name or address, with no name or
 * password. Whether the name resolves to a public address is for
 * the browser package to check, on every request it makes. */
export function marketingSiteAddressCheck(address: string):
  MarketingSiteAddress {
  let u: URL;
  try { u = new URL(address.trim()); } catch {
    return { ok: false, why: "not an address" };
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") {
    return { ok: false, why: "only http and https addresses" };
  }
  if (u.username !== "" || u.password !== "") {
    return { ok: false, why: "an address with a name or password" };
  }
  const host = u.hostname.toLowerCase().replace(/\.$/, "");
  const lit = ipLiteral(host);
  if (lit !== null) {
    return marketingSiteIpPrivate(lit)
      ? { ok: false, why: "a private or local address" }
      : { ok: true, url: u.href, host };
  }
  if (host === "" || !host.includes(".") || host === "localhost"
    || LOCAL_END.some((e) => host.endsWith(e))) {
    return { ok: false, why: "a local name" };
  }
  return { ok: true, url: u.href, host };
}

const bare = (h: string) => h.replace(/^www\./, "");

function below(path: string, base: string): boolean {
  const b = base.replace(/\/+$/, "");
  return b === "" || path === b || path.startsWith(`${b}/`);
}

/** A path as written, decoded where it can be: a bad escape stays. */
function decoded(path: string): string {
  try { return decodeURIComponent(path); } catch { return path; }
}

/** Whether an address is of the client's own site (any page of the
 * website's host, with or without `www.`) or of, or below, a link the
 * client gave at intake. Anything else is not the client's. */
export function marketingSiteOwn(address: string, website: string | null,
  links: readonly string[]): boolean {
  let u: URL;
  try { u = new URL(address); } catch { return false; }
  const host = bare(u.hostname.toLowerCase());
  const path = decoded(u.pathname);
  const same = (given: string) => {
    try { return bare(new URL(given).hostname.toLowerCase()) === host; }
    catch { return false; }
  };
  if (website !== null && same(website)) return true;
  return links.some((l) => {
    try {
      return same(l) && below(path, decoded(new URL(l).pathname));
    } catch { return false; }
  });
}

/** The social platforms: a rival's page here is never looked at, only
 * a link the client gave. */
const SOCIAL = ["instagram.com", "facebook.com", "fb.com", "tiktok.com",
  "x.com", "twitter.com", "linkedin.com", "snapchat.com", "youtube.com",
  "youtu.be", "threads.net", "pinterest.com", "wa.me", "whatsapp.com",
  "t.me", "telegram.org"];

/** Whether an address is a page of a social platform. */
export function marketingSiteIsSocial(address: string): boolean {
  try {
    const h = new URL(address).hostname.toLowerCase().replace(/^www\./, "");
    return SOCIAL.some((s) => h === s || h.endsWith(`.${s}`));
  } catch { return false; }
}
