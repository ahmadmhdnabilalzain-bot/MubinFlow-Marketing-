// One look at one page, as a person would see it: a fresh private
// browser window (no stored cookies, no login), a plain agent name, a
// time limit, nothing typed or sent, every request guarded.
import {
  MARKETING_SITE_LIMITS, marketingSiteAddressCheck, type MarketingSiteOutput,
  type MarketingSiteView,
} from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingFiles, type MarketingSite,
} from "@payroll/marketing/marketing";
import { chromium, type BrowserContext, type Page } from "playwright-core";
import { findChromium } from "./chromium";
import { readFacts } from "./facts";
import { makeGuard, type Guard, type GuardOptions } from "./guard";
import { watch, type Net } from "./net";
import { signInWall, WALL_WORDS } from "./wall";
import { takeShots } from "./shots";

/** How the viewer is made. The three flags are for tests and the
 * proof; the product sets none of them. */
export type SiteLookOptions = GuardOptions & {
  files: MarketingFiles;
  /** Seconds one look may take; the contract's if unset. */
  seconds?: number;
  /** An egress proxy for the browser, for the proof. */
  proxy?: string;
  /** A Chromium path, if not found on the machine. */
  chromium?: string;
};

const VIEWS = {
  desktop: { viewport: { width: 1366, height: 850 }, mobile: false },
  mobile: { viewport: { width: 390, height: 844 }, mobile: true },
} as const;

class Refused extends Error {}
class Failed extends Error {}

async function fileOf(context: BrowserContext, guard: Guard, origin: string,
  path: string, kind: "sitemap" | "robots") {
  let url = new URL(path, origin).href;
  for (let hop = 0; hop < 4; hop++) {
    const no = await guard.request(url, true);
    if (no !== null) return { exists: false, status: 0 };
    const r = await context.request.get(url, { maxRedirects: 0,
      timeout: 8000, failOnStatusCode: false });
    const next = r.headers()["location"];
    if (r.status() >= 300 && r.status() < 400 && next) {
      url = new URL(next, url).href;
      continue;
    }
    const text = r.ok() ? (await r.text()).slice(0, 4000) : "";
    const real = kind === "sitemap" ? /<(urlset|sitemapindex)\b/.test(text)
      : text !== "" && !/^\s*</.test(text);
    return { exists: real, status: r.status() };
  }
  return { exists: false, status: 310 };
}

async function open(o: SiteLookOptions, view: MarketingSiteView) {
  const exe = o.chromium ?? findChromium();
  if (!exe) throw new Failed("no Chromium was found on this machine");
  const v = VIEWS[view];
  const browser = await chromium.launch({ executablePath: exe,
    args: ["--no-sandbox", "--hide-scrollbars"],
    ...(o.proxy ? { proxy: { server: o.proxy } } : {}) });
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
    throw new Failed(`the page did not load: ${String(
      (e as Error).message).split("\n")[0]}`.slice(0, 300));
  }
  await page.waitForLoadState("networkidle", { timeout: 4000 })
    .catch(() => undefined);
  return status;
}

async function run(o: SiteLookOptions, client: string,
  url: string, view: MarketingSiteView, allowed: readonly string[]):
  Promise<MarketingSiteOutput> {
  const guard = makeGuard(allowed, o);
  const { browser, context, page } = await open(o, view);
  try {
    const net = await watch(context, page, guard);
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
      net, file: (p, k) => fileOf(context, guard, end.origin, p, k) });
    if (net.stop !== null) throw new Refused(net.stop);
    return { view, pictures: shots.pictures,
      pageHeightPx: shots.pageHeightPx, facts };
  } finally {
    await browser.close().catch(() => undefined);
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
    const late = new Promise<never>((_, no) => {
      timer = setTimeout(() => no(new Failed("the look took longer than "
        + `${seconds} seconds`)), (seconds + 10) * 1000);
    });
    try {
      const looked = await Promise.race([run(o, client, a.url, r.view,
        r.allowed), late]);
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
