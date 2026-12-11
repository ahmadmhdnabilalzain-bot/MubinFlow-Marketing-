// One size of one page: the pictures, the sections and the notes on
// a cookie banner and on the fixed parts held for the tall picture.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  dismissConsent, holdFixed, readSections, releaseFixed,
} from "./inpage-layout";
import { mainColours } from "./palette";
import { imagesLanded, readHeight, slowScroll, toTop } from "./scroll";
import { SIZES, type Locked, type Scene, type SizeName } from "./scene";
import type { Section, ViewResult } from "./types";

/** The tallest picture one page may give, in pixels. */
export const MAX_HEIGHT = 16000;
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-")
  .replace(/^-|-$/g, "").slice(0, 24);

async function bringIn(sc: Scene, vh: number) {
  const consent = await sc.page.evaluate(dismissConsent);
  if (consent.dismissedWith !== null) await sc.page.waitForTimeout(500);
  await slowScroll(sc.page, { stepPx: Math.round(vh * 0.6), pauseMs: 150,
    maxMs: 20000, maxHeight: MAX_HEIGHT + 4000 });
  await imagesLanded(sc.page);
  await toTop(sc.page);
  await sc.page.waitForTimeout(300);
  return consent;
}

/** Takes every picture of a size; `out` is the capture's folder. */
export async function captureView(l: Locked, sc: Scene, size: SizeName,
  out: string): Promise<ViewResult> {
  const s = SIZES[size], page = sc.page;
  const consent = await bringIn(sc, s.h);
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
  for (const [i, r] of raw.entries()) {
    const sec: Section = { index: i + 1, ...r };
    if (r.box.y < MAX_HEIGHT && r.box.h > 0) {
      const name = `sections/${size}-${String(i + 1).padStart(2, "0")}-`
        + `${slug(r.role)}.png`;
      const h = Math.min(r.box.h, MAX_HEIGHT - r.box.y);
      writeFileSync(join(out, name), await page.screenshot({ type: "png",
        fullPage: true, clip: { x: 0, y: r.box.y, width: s.w, height: h } }));
      sec.picture = name;
    }
    sections.push(sec);
  }
  await page.evaluate(releaseFixed);
  const colours = await mainColours(l.browser, first);
  return { size, viewport: { w: s.w, h: s.h }, pageHeightPx: height,
    truncated: height > MAX_HEIGHT,
    pictures: { full: `${size}-full.png`, first: `${size}-first.png` },
    sections, consent: { seen: consent.seen,
      dismissedWith: consent.dismissedWith }, fixedElementsHeld: held,
    firstScreenColours: colours };
}
