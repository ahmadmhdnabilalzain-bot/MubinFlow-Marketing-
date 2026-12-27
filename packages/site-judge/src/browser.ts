import { chromium, type Browser, type BrowserContext, type Page }
  from "playwright-core";
import { findChromium } from "../../site-look/src/chromium";
import { launchQuiet } from "../../site-look/src/quiet-build.mjs";
import { NAME_SHIM } from "../../site-look/src/name-shim.mjs";
import { INIT_SCRIPT } from "./inpage";
import { PHONE_PROFILE as PP, type Locale, type Viewport }
  from "./types";

/** Split a quoted-argument string such as `--a --b="c d"` into args. */
export function splitArgs(s: string | undefined): string[] {
  const out: string[] = [];
  for (const m of (s ?? "").matchAll(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g))
    out.push(m[0].replace(/"([^"]*)"|'([^']*)'/g, "$1$2"));
  return out;
}

const BASE_ARGS = ["--no-sandbox", "--use-gl=angle",
  "--use-angle=swiftshader", "--enable-unsafe-swiftshader",
  "--ignore-gpu-blocklist"];

/** Extra args come last, so they win over the defaults. */
export async function launch(path?: string, extra: string[] = [])
  : Promise<Browser> {
  const exe = path ?? findChromium();
  if (!exe) throw new Error("no Chromium found; set MARKETING_SITE_CHROMIUM");
  return launchQuiet(chromium, { executablePath: exe,
    args: [...BASE_ARGS, ...extra] });
}

export interface Opened { ctx: BrowserContext; page: Page;
  bytes: () => { total: number; requests: number }; errors: string[] }

const LOCAL = /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//;

/** `allow` replaces the local-only rule: `null` installs no route
 *  (the caller watches the wire), a function chooses by address;
 *  `ua` sets the user agent. Unset, nothing but this machine is
 *  reachable and the browser's own agent is used. */
export async function open(b: Browser, v: Viewport, l: Locale,
  o: { video?: string; reduced?: boolean; noGL?: boolean;
  throttle?: boolean; allow?: ((url: string) => boolean) | null;
  ua?: string }):
  Promise<Opened> {
  const ctx = await b.newContext({
    viewport: { width: v.width, height: v.height },
    isMobile: v.mobile, hasTouch: v.mobile,
    deviceScaleFactor: v.mobile ? 2 : 1,
    locale: l === "ar" ? "ar-AE" : "en-GB",
    extraHTTPHeaders: { "accept-language": l === "ar" ? "ar-AE,ar" : "en" },
    reducedMotion: o.reduced ? "reduce" : "no-preference",
    ...(o.ua ? { userAgent: o.ua } : {}),
    ...(o.video ? { recordVideo: { dir: o.video,
      size: { width: v.width, height: v.height } } } : {}),
  });
  // The judge never touches the network: only this machine is allowed.
  const ok = o.allow === undefined ? (u: string) => LOCAL.test(u) : o.allow;
  if (ok !== null) await ctx.route("**/*", (r) => ok(r.request().url())
    || r.request().url().startsWith("data:") ? r.continue() : r.abort());
  await ctx.addInitScript(NAME_SHIM);
  await ctx.addInitScript(INIT_SCRIPT);
  if (o.noGL) await ctx.addInitScript("window.__noGL = true;");
  const page = await ctx.newPage();
  if (o.throttle) await throttle(ctx, page);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" && !/Failed to load resource/.test(m.text()))
      errors.push(m.text());
  });
  let total = 0, requests = 0;
  page.on("response", async (r) => {
    requests++;
    try { total += (await r.body()).length; } catch { /* redirect */ }
  });
  return { ctx, page, errors, bytes: () => ({ total, requests }) };
}

/** CPU slowed 4 times, 1.6 Mbps down, 150 ms round trip. */
async function throttle(ctx: BrowserContext, page: Page): Promise<void> {
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate",
    { rate: PP.cpuSlowdown });
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", { offline: false,
    latency: PP.rttMs, downloadThroughput: PP.downKbps * 1000 / 8,
    uploadThroughput: PP.upKbps * 1000 / 8 });
}
