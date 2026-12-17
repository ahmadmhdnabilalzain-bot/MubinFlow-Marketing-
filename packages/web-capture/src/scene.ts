// One guarded browser window on one page. It reuses the guard of
// `site-look`: the door that resolves and judges every name, the
// watcher that refuses every send, and the sign-in wall rule.
import { chromium, type Browser, type BrowserContext, type Page }
  from "playwright-core";
import { findChromium } from "../../site-look/src/chromium";
import { makeGuard } from "../../site-look/src/guard";
import { watch, type Net } from "../../site-look/src/net";
import { startDoor, type Door } from "../../site-look/src/proxy";
import {
  Failed, Refused, load, lock,
} from "../../site-look/src/session";
import { signInWall, WALL_WORDS } from "../../site-look/src/wall";
import type { Gate } from "./gate";
import { demoSignIn } from "./demo-signin";
import { followLang } from "./lang";
import { LCP_SCRIPT } from "./measures";
import type { CaptureOptions } from "./types";

export const AGENT = "MubinFlow-Capture/1.0";
export const SIZES = {
  desktop: { w: 1440, h: 900, phone: false },
  phone: { w: 390, h: 844, phone: true },
} as const;
/** A named size, or `w` and a width: 320 to 1920 for the eight of
 * never-list item L8 (a phone below 768, a desktop from it). */
export type SizeName = keyof typeof SIZES | `w${number}`;
export type SizeSpec = { w: number; h: number; phone: boolean };

export function sizeOf(name: SizeName): SizeSpec {
  if (name === "desktop" || name === "phone") return SIZES[name];
  const w = Number(name.slice(1));
  return { w, h: w < 768 ? 844 : 900, phone: w < 768 };
}
const PHONE_UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) "
  + `AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 `
  + `Safari/604.1 ${AGENT}`;

export type Kept = Map<string, { type: string; bytes: Buffer }>;
export type Scene = { page: Page; context: BrowserContext; net: Net;
  status: number; finalUrl: string; kept: Kept; langNote?: string };

/** The browser and its door, closed together. */
export type Locked = { browser: Browser; door: Door;
  refused: Map<string, string>; close(): Promise<void> };

export async function lockedBrowser(o: CaptureOptions): Promise<Locked> {
  const refused = new Map<string, string>();
  const door = await startDoor({ ...(o.allowLocal ? { allowLocal: true }
    : {}), ...(o.upstream ? { upstream: o.upstream } : {}),
  refused: (h, w) => { refused.set(h.toLowerCase(), w); } });
  const exe = o.chromium ?? findChromium();
  if (!exe) { await door.close();
    throw new Failed("no Chromium was found on this machine"); }
  const browser = await chromium.launch({ executablePath: exe,
    args: lock(door.address) }).catch(async (e) => { await door.close();
    throw e; });
  return { browser, door, refused, close: async () => { door.stop();
    await browser.close().catch(() => undefined); await door.close(); } };
}

const KEEP = /^(image|video|audio)\//i;

function keepBodies(page: Page, kept: Kept) {
  let sum = 0;
  page.on("response", (r) => { void (async () => {
    const type = r.headers()["content-type"] ?? "";
    if (!KEEP.test(type) || r.status() !== 200) return;
    const body = await r.body().catch(() => null);
    if (!body || body.length > 8e6 || sum + body.length > 40e6) return;
    sum += body.length; kept.set(r.url(), { type, bytes: body });
  })(); });
}

/** Opens a window in a size and loads the page in it, with no
 * judgement of a sign-in wall: the caller reads `status` itself. */
export async function openPage(l: Locked, o: CaptureOptions, url: string,
  size: SizeName, hosts: string[], gate: Gate, ms: number,
  video?: { dir: string }): Promise<Scene> {
  const s = sizeOf(size);
  const context = await l.browser.newContext({
    viewport: { width: s.w, height: s.h }, isMobile: s.phone,
    hasTouch: s.phone, deviceScaleFactor: 1, serviceWorkers: "block",
    userAgent: s.phone ? PHONE_UA : AGENT, acceptDownloads: false,
    permissions: [], locale: "en-GB",
    ...(video ? { recordVideo: { dir: video.dir,
      size: { width: s.w, height: s.h } } } : {}) });
  // tsx and vitest wrap functions with __name or __name2; the page
  // has neither.
  await context.addInitScript("window.__name = window.__name2 = "
    + "(f) => f;");
  await context.addInitScript(LCP_SCRIPT);
  await demoSignIn(context, url, o, o.chromium ?? findChromium() ?? "");
  const page = await context.newPage();
  const net = await watch(context, page, makeGuard(hosts,
    o.allowLocal ? { allowLocal: true } : {}));
  net.refused = l.refused; net.onStop = l.door.stop;
  const kept: Kept = new Map();
  if (o.assets) keepBodies(page, kept);
  await gate.wait(new URL(url).hostname);
  const status = await load(page, url, net, ms);
  const end = new URL(page.url());
  if (!hosts.includes(end.hostname.toLowerCase())) {
    throw new Refused("the page left the site it was asked for"); }
  return { page, context, net, status, finalUrl: page.url(), kept };
}

/** Opens a window in a size and loads the page in it; a sign-in
 * wall refuses the capture. */
export async function openScene(l: Locked, o: CaptureOptions, url: string,
  size: SizeName, hosts: string[], gate: Gate, ms: number,
  video?: { dir: string }): Promise<Scene> {
  const sc = await openPage(l, o, url, size, hosts, gate, ms, video);
  const wall = await signInWall(sc.page, sc.status, url);
  if (wall !== null) throw new Refused(`behind a sign-in (${wall}): `
    + WALL_WORDS);
  if (o.lang && !/\/robots\.txt$/.test(url)) {
    sc.langNote = await followLang(sc, o.lang, hosts, async (to) => {
      await gate.wait(new URL(to).hostname);
      return load(sc.page, to, sc.net, ms); });
    const end = new URL(sc.page.url()).hostname.toLowerCase();
    if (!hosts.includes(end)) throw new Refused(
      "the page left the site it was asked for");
  }
  return sc;
}

export { Failed, Refused };
