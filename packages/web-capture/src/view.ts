// One size of one page: the pictures, the sections and the notes on
// a cookie banner and on the fixed parts held for the tall picture.
import { mkdirSync, writeFileSync } from "node:fs";
import type { Page } from "playwright-core";
import { join } from "node:path";
import {
  dismissConsent, hideCanvases, holdFixed, readBotCheck, readSections,
  releaseFixed,
} from "./inpage-layout";
import { mainColours } from "./palette";
import { waitReady } from "./ready";
import { imagesLanded, readHeight, slowScroll, toTop, walkInner }
  from "./scroll";
import { captureScrollSet } from "./scroll-set";
import { cropPicture, stitchPage } from "./stitch";
import { Refused, sizeOf, type Locked, type Scene, type SizeName }
  from "./scene";
import type { Section, ViewResult } from "./types";

/** The tallest picture one page may give, in pixels. */
export const MAX_HEIGHT = 16000;
/** How long a page that showed no real content is given, second time. */
export const RETRY_WAIT_MS = 20000;
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-")
  .replace(/^-|-$/g, "").slice(0, 24);

/** A picture that gives up after `ms` instead of 30 seconds. A heavy
 * page (a moving canvas drawn in software) can take longer; then the
 * canvases are hidden once, counted, and the picture is taken again. */
export type Shoot = { hidden: number;
  take(o: Parameters<Page["screenshot"]>[0]): Promise<Buffer> };
export function shooter(page: Page, ms = 15000): Shoot {
  const st: Shoot = { hidden: 0, take: async (o) => {
    try { return await page.screenshot({ ...o, timeout: ms }); } catch (e) {
      if (st.hidden > 0 || !/Timeout/.test(String(e))) throw e;
      st.hidden = await page.evaluate(hideCanvases);
      if (st.hidden === 0) throw e;
      return page.screenshot({ ...o, timeout: 30000 });
    } } };
  return st;
}

/** The wait ran out on a loader or on thin content: scroll a little,
 * wait much longer, and look again. Nothing is typed or passed. */
async function waitAgain(sc: Scene, vh: number) {
  await sc.page.evaluate((y) => window.scrollTo(0, y), Math.round(vh / 2));
  await sc.page.waitForTimeout(1000);
  await toTop(sc.page);
  return waitReady(sc.page, RETRY_WAIT_MS);
}

async function bringIn(sc: Scene, vh: number) {
  let retried = false;
  let first = await waitReady(sc.page);
  if (!first.ready) { retried = true; first = await waitAgain(sc, vh); }
  let consent = await sc.page.evaluate(dismissConsent);
  if (consent.dismissedWith !== null) await sc.page.waitForTimeout(500);
  const step = Math.round(vh * 0.6);
  await walkInner(sc.page, step, 150, 20000);
  await slowScroll(sc.page, { stepPx: step, pauseMs: 150,
    maxMs: 20000, maxHeight: MAX_HEIGHT + 4000 });
  await imagesLanded(sc.page);
  await toTop(sc.page);
  const state = await waitReady(sc.page, 4000);
  if (consent.dismissedWith === null) {
    // Banners often come late: one more look, after a short wait.
    await sc.page.waitForTimeout(1500);
    const again = await sc.page.evaluate(dismissConsent);
    if (again.seen) consent = again;
    if (again.dismissedWith !== null) await sc.page.waitForTimeout(500);
  }
  return { consent, state, retried };
}

/** The full picture at once; if that will not come, joined from
 * pieces. If the pieces fail too, the first error is the one given. */
export async function fullPicture(whole: () => Promise<Buffer>,
  pieces: () => Promise<Buffer>): Promise<{ png: Buffer;
  stitched: boolean }> {
  try { return { png: await whole(), stitched: false }; } catch (e) {
    try { return { png: await pieces(), stitched: true }; }
    catch { throw e; }
  }
}

/** Takes every picture of a size; `out` is the capture's folder. */
export async function captureView(l: Locked, sc: Scene, size: SizeName,
  out: string, o: { scrollSet?: boolean; scrollCap?: number } = {}):
  Promise<ViewResult> {
  const s = sizeOf(size), page = sc.page;
  const { consent, state, retried } = await bringIn(sc, s.h);
  if (!state.ready) {
    const check = await page.evaluate(readBotCheck);
    if (check !== null) throw new Refused(`behind a bot check ("${check
    }"): write "not seen: bot check" for this page; do not look for a `
      + "way round it");
  }
  const shot = shooter(page);
  const first = await shot.take({ type: "png" });
  writeFileSync(join(out, `${size}-first.png`), first);
  const height = await page.evaluate(readHeight);
  const held = await page.evaluate(holdFixed);
  const cap = Math.min(height, MAX_HEIGHT);
  const { png: full, stitched } = await fullPicture(
    () => shot.take({ type: "png", fullPage: true,
      clip: { x: 0, y: 0, width: s.w, height: cap } }),
    () => stitchPage(l.browser, page, s.w, cap, s.h));
  writeFileSync(join(out, `${size}-full.png`), full);
  const raw = await page.evaluate(readSections);
  mkdirSync(join(out, "sections"), { recursive: true });
  const sections: Section[] = [];
  // The page can be shorter now than when the boxes were read.
  const now = Math.min(await page.evaluate(readHeight), MAX_HEIGHT);
  let skipped = 0;
  for (const [i, r] of raw.entries()) {
    const sec: Section = { index: i + 1, ...r };
    // A box can lie partly or wholly outside the page (a header
    // parked above it): the picture is the part inside.
    const top = Math.max(0, Math.floor(r.box.y));
    const h = Math.floor(Math.min(r.box.y + r.box.h, now) - top);
    if (h >= 1) {
      const name = `sections/${size}-${String(i + 1).padStart(2, "0")}-`
        + `${slug(r.role)}.png`;
      writeFileSync(join(out, name), stitched
        ? await cropPicture(l.browser, full, s.w, top, h)
        : await shot.take({ type: "png", fullPage: true,
          clip: { x: 0, y: top, width: s.w, height: h } }));
      sec.picture = name;
    } else if (r.box.h >= 1) skipped += 1;
    sections.push(sec);
  }
  await page.evaluate(releaseFixed);
  const scroll = o.scrollSet && s.phone ? await captureScrollSet(page, out,
    size, Math.min(height, MAX_HEIGHT), o.scrollCap) : undefined;
  const colours = await mainColours(l.browser, first);
  return { size, viewport: { w: s.w, h: s.h }, pageHeightPx: height,
    truncated: height > MAX_HEIGHT,
    pictures: { full: `${size}-full.png`, first: `${size}-first.png` },
    sections, consent: { seen: consent.seen,
      dismissedWith: consent.dismissedWith, buttons: consent.buttons },
    canvasesHidden: shot.hidden, retriedWait: retried, stitched,
    fixedElementsHeld: held,
    ready: state.ready, loaderOnly: state.loaderOnly,
    sectionsSkipped: skipped,
    firstScreenColours: colours, ...(scroll ? { scroll } : {}) };
}
