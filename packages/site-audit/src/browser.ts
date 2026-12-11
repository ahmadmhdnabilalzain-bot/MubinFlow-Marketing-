// The browser runs: site-judge's own numbers (LCP, CLS, INP, frame
// rate, bytes) taken on a live page. The browser reaches the web only
// through the look's door (public addresses, each judged), sends only
// reads, never submits a form, and clicks only what opens and closes
// things. One navigation a second to a host; the page's own files and
// third-party files load as they would for a visitor.
import type { Browser, Page } from "playwright-core";
import { PHONE_PROFILE, VIEWPORTS, launch, open, readNumbers }
  from "../../site-judge/src/index";
import { makeGuard } from "../../site-look/src/guard";
import { lock, startDoor, watch } from "../../site-look/src/index";
import { pace } from "../../web-read/src/pace";
import { AGENT } from "../../web-read/src/types";
import type { Measured } from "./types";

export interface MeasureOptions { hosts: string[]; gapMs: number;
  allowLocal?: boolean; upstream?: string; chromium?: string;
  chromiumArgs?: string[] }

const OPENERS = "summary, [role=tab], [aria-haspopup], "
  + "button[aria-expanded]";

/** Opens menus and accordions only; nothing that sends or buys. */
async function tapSafe(p: Page, mobile: boolean): Promise<number> {
  let n = 0;
  await p.evaluate(() => scrollTo(0, 0));
  for (const t of (await p.locator(OPENERS).all()).slice(0, 4)) {
    try {
      if (await t.evaluate((e) => e.closest("form") !== null)) continue;
      await t.scrollIntoViewIfNeeded({ timeout: 1000 });
      const b = await t.boundingBox();
      if (!b) continue;
      const x = b.x + b.width / 2, y = b.y + b.height / 2;
      if (mobile) await p.touchscreen.tap(x, y);
      else await p.mouse.click(x, y);
      n++;
      await p.waitForTimeout(150);
    } catch { /* moved or detached: skip it */ }
  }
  for (const k of ["Tab", "Tab", "ArrowDown"]) {
    await p.keyboard.press(k);
    n++;
    await p.waitForTimeout(150);
  }
  await p.waitForTimeout(300);
  return n;
}

async function scroll(p: Page): Promise<void> {
  const total = await p.evaluate(() =>
    document.documentElement.scrollHeight - innerHeight);
  await p.evaluate(() => { (window as never as { __judge: { on: boolean } })
    .__judge.on = true; });
  for (let y = 0; y < total; y += 60) {
    await p.evaluate((yy) => scrollTo(0, yy), y);
    await p.waitForTimeout(16);
  }
  await p.evaluate(() => { (window as never as { __judge: { on: boolean } })
    .__judge.on = false; });
}

const PROBE = `(() => {
  const els = [...document.querySelectorAll("header a, nav a")].slice(0, 12);
  if (els.length < 2) return null;
  const xs = els.map((e) => { const r = e.getBoundingClientRect();
    return r.left + r.width / 2; });
  const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
  return mean > innerWidth * 0.55 ? true : mean < innerWidth * 0.45
    ? false : null;
})()`;

async function runOne(b: Browser, url: string, kind: Measured["kind"],
  locale: Measured["locale"], o: MeasureOptions): Promise<Measured> {
  const phone = kind === "phone-throttled";
  const v = phone ? { name: "phone" as const, mobile: true,
    width: PHONE_PROFILE.width, height: PHONE_PROFILE.height }
    : VIEWPORTS[0]!;
  const op = await open(b, v, locale, { allow: null, ua: AGENT,
    throttle: phone });
  try {
    await watch(op.ctx, op.page, makeGuard(o.hosts,
      o.allowLocal ? { allowLocal: true } : {}));
    await pace(new URL(url).hostname, o.gapMs);
    await op.page.goto(url, { timeout: 60000, waitUntil: "load" });
    await op.page.waitForTimeout(phone ? 2500 : 800);
    if (!phone) await scroll(op.page);
    const driven = await tapSafe(op.page, phone);
    const numbers = await readNumbers(op.page, op.bytes(), op.errors,
      driven);
    const meta = await op.page.evaluate(`({ rtl: getComputedStyle(
      document.documentElement).direction === "rtl", over:
      document.documentElement.scrollWidth > innerWidth + 1,
      mirror: ${PROBE} })`) as { rtl: boolean; over: boolean;
      mirror: boolean | null };
    return { id: `${kind}-${locale}`, page: url, kind, locale, numbers,
      dirRtl: meta.rtl, overflowX: meta.over, navMirrored: meta.mirror };
  } finally { await op.ctx.close().catch(() => undefined); }
}

/** Desktop and throttled-phone runs of each page; one desktop run of
 *  the Arabic home page when there is one. A failed page is a note. */
export async function measure(pages: string[], arabic: string | null,
  o: MeasureOptions): Promise<{ measured: Measured[]; notes: string[] }> {
  const door = await startDoor({ ...(o.allowLocal ? { allowLocal: true }
    : {}), ...(o.upstream ? { upstream: o.upstream } : {}) });
  const measured: Measured[] = [];
  const notes: string[] = [];
  const b = await launch(o.chromium, [...lock(door.address),
    ...(o.chromiumArgs ?? [])]);
  const plan: [string, Measured["kind"], Measured["locale"]][] = [
    ...pages.flatMap((u): [string, Measured["kind"], "en"][] => [
      [u, "desktop", "en"], [u, "phone-throttled", "en"]]),
    ...(arabic ? [[arabic, "desktop", "ar"] as [string,
      Measured["kind"], "ar"]] : [])];
  try {
    for (const [u, kind, loc] of plan) {
      try { measured.push(await runOne(b, u, kind, loc, o)); } catch (e) {
        notes.push(`browser run failed: ${kind} ${u}: ${String(
          (e as Error).message).split("\n")[0]}`);
      }
    }
  } finally {
    door.stop();
    await b.close().catch(() => undefined);
    await door.close();
  }
  return { measured, notes };
}
