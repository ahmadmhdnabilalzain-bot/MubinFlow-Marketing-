// The screenshots of an app's own store page. Apple's lookup answers
// with them; Google Play's page lists them as pictures. Reads only,
// through the guarded fetch.
import { safeFetch, type SafeOptions } from "@payroll/marketing-web-read";

export const STORE_MOST = 8;

export type StoreOptions = SafeOptions & {
  /** A test's stand-in for the fetch. */
  get?: (url: string) => Promise<{ status: number; body: Buffer }>;
};

export type StoreAnswer =
  | { ok: true; pictures: Buffer[]; from: string[] }
  | { ok: false; why: string };

const host = (u: URL) => u.hostname.toLowerCase();

/** The pictures' addresses of an Apple lookup answer. */
export function appleShots(body: string): string[] {
  const r = JSON.parse(body) as { results?: { screenshotUrls?: string[];
    ipadScreenshotUrls?: string[] }[] };
  const first = r.results?.[0];
  return first?.screenshotUrls?.length ? first.screenshotUrls
    : first?.ipadScreenshotUrls ?? [];
}

/** The screenshot pictures of a Google Play page. */
export function playShots(html: string): string[] {
  const out: string[] = [];
  const re = new RegExp('<img[^>]+src="(https://play-lh\\.googleusercontent'
    + '\\.com/[^"]+)"[^>]*alt="Screenshot[^"]*"', "g");
  for (const m of html.matchAll(re)) out.push(m[1]!.split("=")[0] + "=w1440");
  return [...new Set(out)];
}

/** Which store a listing is, and what to read for its pictures. */
export function listing(url: string): { kind: "apple" | "play";
  read: string } | null {
  let u: URL;
  try { u = new URL(url); } catch { return null; }
  if (host(u) === "apps.apple.com") {
    const id = /\/id(\d+)/.exec(u.pathname)?.[1];
    const cc = /^\/([a-z]{2})\//.exec(u.pathname)?.[1] ?? "ae";
    return id ? { kind: "apple", read:
      `https://itunes.apple.com/lookup?id=${id}&country=${cc}` } : null;
  }
  if (host(u) === "play.google.com" && u.pathname === "/store/apps/details"
    && /^[\w.]+$/.test(u.searchParams.get("id") ?? "")) {
    return { kind: "play", read: url };
  }
  return null;
}

export async function storePictures(url: string, o: StoreOptions = {}):
  Promise<StoreAnswer> {
  const l = listing(url);
  if (!l) return { ok: false, why: "not an App Store or Google Play page" };
  const get = o.get ?? ((u: string) => safeFetch(u, { ...o,
    maxBytes: 8 * 1024 * 1024 }));
  try {
    const r = await get(l.read);
    if (r.status !== 200) {
      return { ok: false, why: `the store answered ${r.status}` };
    }
    const text = r.body.toString("utf8");
    const from = (l.kind === "apple" ? appleShots(text) : playShots(text))
      .slice(0, STORE_MOST);
    const pictures: Buffer[] = [];
    for (const u of from) {
      const p = await get(u);
      if (p.status === 200) pictures.push(p.body);
    }
    return pictures.length ? { ok: true, pictures, from }
      : { ok: false, why: "the store page shows no screenshots" };
  } catch (e) {
    return { ok: false, why: `the store page was not read: ${
      (e as Error).message}`.slice(0, 200) };
  }
}
