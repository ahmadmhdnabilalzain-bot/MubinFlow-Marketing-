// One size of one page: the pictures, the sections and the notes on
// a cookie banner and on the fixed parts held for the tall picture.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  dismissConsent, holdFixed, readSections, releaseFixed,
} from "./inpage-layout";
import { mainColours } from "./palette";
import { waitReady } from "./ready";
import { imagesLanded, readHeight, slowScroll, toTop, walkInner }
  from "./scroll";
import { captureScrollSet } from "./scroll-set";
import { sizeOf, type Locked, type Scene, type SizeName } from "./scene";
import type { Section, ViewResult } from "./types";

/** The tallest picture one page may give, in pixels. */
export const MAX_HEIGHT = 16000;
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-")
  .replace(/^-|-$/g, "").slice(0, 24);

async function bringIn(sc: Scene, vh: number) {
  await waitReady(sc.page);
  const consent = await sc.page.evaluate(dismissConsent);
  if (consent.dismissedWith !== null) await sc.page.waitForTimeout(500);
  const step = Math.round(vh * 0.6);
  await walkInner(sc.page, step, 150, 20000);
  await slowScroll(sc.page, { stepPx: step, pauseMs: 150,
    maxMs: 20000, maxHeight: MAX_HEIGHT + 4000 });
  await imagesLanded(sc.page);
  await toTop(sc.page);
  const state = await waitReady(sc.page, 4000);
  return { consent, state };
}

/** Takes every picture of a size; `out` is the capture's folder. */
export async function captureView(l: Locked, sc: Scene, size: SizeName,
  out: string, o: { scrollSet?: boolean; scrollCap?: number } = {}):
  Promise<ViewResult> {
  const s = sizeOf(size), page = sc.page;
  const { consent, state } = await bringIn(sc, s.h);
  const first = await page.screenshot({ type: "png" });
  writeFileSync(join(out, `${size}-first.png`), first);
  const height = await page.evaluate(readHeight);
  const held = await page.evaluate(holdFixed);
  const cap = Math.min(height, MAX_HEIGHT);
  const full = await page.screenshot({ type: "png", fullPage: true,
    clip: { x: 0, y: 0, width: s.w, height: cap } });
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
      writeFileSync(join(out, name), await page.screenshot({ type: "png",
        fullPage: true, clip: { x: 0, y: top, width: s.w, height: h } }));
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
      dismissedWith: consent.dismissedWith }, fixedElementsHeld: held,
    ready: state.ready, loaderOnly: state.loaderOnly,
    sectionsSkipped: skipped,
    firstScreenColours: colours, ...(scroll ? { scroll } : {}) };
}
