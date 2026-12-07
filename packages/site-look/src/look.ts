// One look at one page, as a person would see it: a fresh private
// browser window (no stored cookies, no login), a plain agent name, a
// time limit, nothing typed or sent, every request guarded, and every
// connection made through the door of the look (`proxy.ts`).
import {
  MARKETING_SITE_LIMITS, marketingSiteAddressCheck, type MarketingSiteOutput,
  type MarketingSiteView,
} from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingFiles, type MarketingSite,
} from "@payroll/marketing/marketing";
import { chromium, type Page } from "playwright-core";
import { findChromium } from "./chromium";
import { readFacts } from "./facts";
import { makeGuard, type GuardOptions } from "./guard";
import { watch, type Net } from "./net";
import { startDoor, type Door } from "./proxy";
import { signInWall, WALL_WORDS } from "./wall";
import { takeShots } from "./shots";

/** How the viewer is made. `allowLocal` is for tests only. */
export type SiteLookOptions = GuardOptions & {
  files: MarketingFiles;
  /** Seconds one look may take; the contract's if unset. */
  seconds?: number;
  /** The host's own outer proxy, if its network has one: the door
   * chains to it, and the outer proxy then resolves the names. */
  upstream?: string;
  /** A Chromium path, if not found on the machine. */
  chromium?: string;
  /** A name resolver and a judge of addresses, for tests. */
  resolve?: (host: string) => Promise<string[]>;
  isPrivate?: (ip: string) => boolean;
};

/** What the browser is started with: it can reach the door and
 * nothing else, resolves no name itself, and sends nothing in the
 * background. */
const lock = (door: string) => ["--no-sandbox", "--hide-scrollbars",
  `--proxy-server=${door}`, "--proxy-bypass-list=<-loopback>",
  "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1",
  "--disable-quic", "--disable-background-networking", "--no-pings",
  "--disable-component-update", "--disable-sync",
  "--disable-features=PrivateNetworkAccessChecks",
  "--force-webrtc-ip-handling-policy",
  "--webrtc-ip-handling-policy=disable_non_proxied_udp"];

const VIEWS = {
  desktop: { viewport: { width: 1366, height: 850 }, mobile: false },
  mobile: { viewport: { width: 390, height: 844 }, mobile: true },
} as const;

class Refused extends Error {}
class Failed extends Error {}

/** A file of the site (sitemap or robots), read by the page itself,
 * so that it goes through the browser and the door like every other
 * request, and each hop of a redirect is judged. */
async function fileOf(page: Page, allowed: readonly string[],
  origin: string, path: string, kind: "sitemap" | "robots") {
  const url = new URL(path, origin).href;
  const got = await page.evaluate(async (u) => {
    try {
      const r = await fetch(u, { credentials: "omit" });
      return { status: r.status, ok: r.ok, url: r.url,
        text: r.ok ? (await r.text()).slice(0, 4000) : "" };
    } catch { return null; }
  }, url).catch(() => null);
  if (got === null) return { exists: false, status: 0 };
  const own = allowed.includes(new URL(got.url).hostname.toLowerCase());
  const real = !own ? false : kind === "sitemap"
    ? /<(urlset|sitemapindex)\b/.test(got.text)
    : got.text !== "" && !/^\s*</.test(got.text);
  return { exists: real, status: got.status };
}

async function open(o: SiteLookOptions, view: MarketingSiteView,
  door: Door) {
  const exe = o.chromium ?? findChromium();
  if (!exe) throw new Failed("no Chromium was found on this machine");
  const v = VIEWS[view];
  const browser = await chromium.launch({ executablePath: exe,
    args: lock(door.address) });
  const context = await browser.newContext({ viewport: v.viewport,
    isMobile: v.mobile, hasTouch: v.mobile, deviceScaleFactor: 1,
    userAgent: MARKETING_SITE_LIMITS.agent, serviceWorkers: "block",
    acceptDownloads: false, permissions: [], locale: "en-GB" });
  return { browser, context, page: await context.newPage() };
}

async function load(page: Page, url: string, net: Net, ms: number) {
  let status = 0;
  try {
    const r = await page.goto(url, { waitUntil: "load", timeout: ms });
    status = r?.status() ?? 0;
  } catch (e) {
    if (net.stop !== null) throw new Refused(net.stop);
    const door = net.refused.get(new URL(url).hostname.toLowerCase());
    if (door !== undefined) throw new Refused(door);
    throw new Failed(`the page did not load: ${String(
      (e as Error).message).split("\n")[0]}`.slice(0, 300));
  }
  await page.waitForLoadState("networkidle", { timeout: 4000 })
    .catch(() => undefined);
  return status;
}

/** What a look can be stopped by, from outside, at any moment. */
type Live = { stop?: () => void };

async function run(o: SiteLookOptions, client: string,
  url: string, view: MarketingSiteView, allowed: readonly string[],
  live: Live): Promise<MarketingSiteOutput> {
  const guard = makeGuard(allowed, o);
  const refused = new Map<string, string>();
  const door = await startDoor({ ...(o.allowLocal ? { allowLocal: true }
    : {}), ...(o.upstream ? { upstream: o.upstream } : {}),
  ...(o.resolve ? { resolve: o.resolve } : {}),
  ...(o.isPrivate ? { isPrivate: o.isPrivate } : {}),
  refused: (h, w) => { refused.set(h.toLowerCase(), w); } });
  live.stop = door.stop;
  const { browser, context, page } = await open(o, view, door)
    .catch(async (e) => { await door.close(); throw e; });
  live.stop = () => { door.stop();
    void browser.close().catch(() => undefined); };
  try {
    const net = await watch(context, page, guard);
    net.refused = refused;
    net.onStop = door.stop;
    const secs = o.seconds ?? MARKETING_SITE_LIMITS.seconds;
    const status = await load(page, url, net, secs * 1000);
    const end = new URL(page.url());
    if (!allowed.includes(end.hostname.toLowerCase())) {
      throw new Refused("the page left the client's own site");
    }
    const wall = await signInWall(page, status, url);
    if (wall !== null) throw new Refused(`behind a sign-in (${wall}): `
      + WALL_WORDS);
    const shots = await takeShots(page, o.files, client,
      VIEWS[view].viewport.height);
    if ("failed" in shots) throw new Failed(shots.failed);
    const facts = await readFacts(page, { status, address: page.url(),
      net, file: (p, k) => fileOf(page, allowed, end.origin, p, k) });
    if (net.stop !== null) throw new Refused(net.stop);
    return { view, pictures: shots.pictures,
      pageHeightPx: shots.pageHeightPx, facts,
      ...(door.outer ? { resolvedBy: "outer-proxy" as const } : {}) };
  } finally {
    door.stop();
    await browser.close().catch(() => undefined);
    await door.close();
  }
}

/** The Site port over Chromium. */
export function createSiteLook(o: SiteLookOptions): MarketingSite {
  return { look: async (client, r) => {
    const a = o.allowLocal ? { ok: true as const, url: r.address }
      : marketingSiteAddressCheck(r.address);
    if (!a.ok) return marketingRefuse("site-refused", a.why);
    const seconds = o.seconds ?? MARKETING_SITE_LIMITS.seconds;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const live: Live = {};
    const late = new Promise<never>((_, no) => {
      timer = setTimeout(() => { live.stop?.(); no(new Failed("the look "
        + `took longer than ${seconds} seconds`)); }, (seconds + 10) * 1000);
    });
    try {
      const looked = await Promise.race([run(o, client, a.url, r.view,
        r.allowed, live), late]);
      return marketingOk({ looked });
    } catch (e) {
      return e instanceof Refused ? marketingRefuse("site-refused",
        e.message) : marketingRefuse("failed", String((e as Error).message)
        .split("\n")[0]!.slice(0, 300));
    } finally {
      clearTimeout(timer);
    }
  } };
}
