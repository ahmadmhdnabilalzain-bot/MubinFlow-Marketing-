// The browser of a look: how it is started (it can reach the door
// and nothing else), the two views, and one load of one page.
import {
  MARKETING_SITE_LIMITS, type MarketingSiteView,
} from "@payroll/contract";
import { DESK, PHONE } from "../../contract/src/site-widths.mjs";
import type { MarketingFiles } from "@payroll/marketing/marketing";
import { chromium, type Browser, type Page } from "playwright-core";
import { findChromium } from "./chromium";
import { launchQuiet } from "./quiet-build.mjs";
import { type GuardOptions } from "./guard";
import { type Net } from "./net";
import type { Door } from "./proxy";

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

const OFF = ["PrivateNetworkAccessChecks", "NetworkTimeServiceQuerying",
  "OptimizationHints", "MediaRouter", "DialMediaRouteProvider", "Translate",
  "AutofillServerCommunication", "InterestFeedContentSuggestions",
  "HttpsUpgrades"];

/** What the browser is started with: it can reach the door and
 * nothing else, resolves no name itself, and sends nothing in the
 * background. */
export const lock = (door: string) => ["--no-sandbox", "--hide-scrollbars",
  `--proxy-server=${door}`, "--proxy-bypass-list=<-loopback>",
  "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1",
  "--disable-quic", "--disable-background-networking", "--no-pings",
  "--disable-component-update", "--disable-sync",
  // background networking off still leaves the sign-in check
  "--gaia-url=http://127.0.0.1:1",
  "--no-first-run", "--disable-default-apps", "--disable-domain-reliability",
  "--disable-client-side-phishing-detection",
  // the last such switch is the only one read, so it replaces the driver's
  // own list: every background caller is named here
  `--disable-features=${OFF.join(",")}`,
  "--force-webrtc-ip-handling-policy",
  "--webrtc-ip-handling-policy=disable_non_proxied_udp"];

export const VIEWS = {
  desktop: { viewport: { width: DESK, height: 850 }, mobile: false },
  mobile: { viewport: { width: PHONE, height: 844 }, mobile: true },
} as const;

export class Refused extends Error {}
export class Failed extends Error {}

/** A fresh private window of a browser, in a view. */
export async function window(browser: Browser, view: MarketingSiteView) {
  const v = VIEWS[view];
  const context = await browser.newContext({ viewport: v.viewport,
    isMobile: v.mobile, hasTouch: v.mobile, deviceScaleFactor: 1,
    userAgent: MARKETING_SITE_LIMITS.agent, serviceWorkers: "block",
    acceptDownloads: false, permissions: [], locale: "en-GB" });
  return { context, page: await context.newPage() };
}

/** The browser, locked to the door. */
export async function launch(o: SiteLookOptions, door: Door) {
  const exe = o.chromium ?? findChromium();
  if (!exe) throw new Failed("no Chromium was found on this machine");
  return launchQuiet(chromium, { executablePath: exe,
    args: lock(door.address) });
}

export async function open(o: SiteLookOptions, view: MarketingSiteView,
  door: Door) {
  const browser = await launch(o, door);
  return { browser, ...await window(browser, view) };
}

export async function load(page: Page, url: string, net: Net, ms: number) {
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
  // the door's own 403 comes back as a page in some builds: its reason is
  // the answer, never "behind a sign-in"
  const shut = status === 403
    ? net.refused.get(new URL(page.url()).hostname.toLowerCase()) : undefined;
  if (shut !== undefined) throw new Refused(shut);
  await page.waitForLoadState("networkidle", { timeout: 4000 })
    .catch(() => undefined);
  return status;
}

