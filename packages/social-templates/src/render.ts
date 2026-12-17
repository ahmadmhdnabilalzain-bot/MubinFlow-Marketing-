// A page through Chromium to a picture at the network's exact size, and
// a check in the page that no text spills out of its box.
import { chromium, type Browser } from "playwright-core";
import { findChromium } from "@payroll/marketing-site-look";
import { pageOf } from "./page";
import { MARKETING_SHAPES, type FamilyDef, type Rendered, type SlideInput }
  from "./types";

/** What must hold in every slide: text stays 24 px inside the edge,
 * text blocks never overlap, a headline does not outgrow its box, and
 * a story keeps its words out of the bands the app covers (250 px at
 * the top, 340 at the bottom). Pictures and marked bleeds are exempt. */
const AUDIT = `(() => {
  const out = [], M = 24;
  const W = innerWidth, H = document.documentElement.clientHeight;
  const story = document.body.classList.contains("role-story");
  const name = (e) => e.tagName.toLowerCase() + (e.className ?
    "." + String(e.className).split(" ")[0] : "");
  const leaves = [...document.querySelectorAll(".s *")].filter((e) =>
    !e.closest(".ph,.bleed,svg") && e.textContent &&
    e.textContent.trim() && !e.children.length);
  for (const e of leaves) {
    const r = e.getBoundingClientRect();
    if (!r.width) continue;
    if (r.left < M || r.right > W - M || r.top < M || r.bottom > H - M) {
      out.push(name(e) + " leaves the slide");
    }
    if (story && !e.closest(".bleed") && (r.top < 244 || r.bottom > H - 334)) {
      out.push(name(e) + " is inside the story's covered bands");
    }
  }
  const fit = [...document.querySelectorAll("[data-fit]")];
  for (const e of fit) {
    const fs = parseFloat(getComputedStyle(e).fontSize);
    if (e.scrollHeight > e.clientHeight + fs * 0.45) {
      out.push(name(e) + " spills");
    }
  }
  for (let i = 0; i < fit.length; i++) for (let j = i + 1; j < fit.length;
    j++) {
    const a = fit[i].getBoundingClientRect();
    const b = fit[j].getBoundingClientRect();
    if (a.left < b.right && b.left < a.right && a.top < b.bottom - 2 &&
      b.top < a.bottom - 2) {
      out.push(name(fit[i]) + " overlaps " + name(fit[j]));
    }
  }
  return out;
})()`;

/** Whether a Chromium is here to render with (tests skip without). */
export const chromiumReady = (): boolean => findChromium() !== null;

export async function launch(): Promise<Browser> {
  const exe = findChromium();
  if (!exe) throw new Error("social templates: no Chromium to render with");
  return chromium.launch({ executablePath: exe, args: ["--no-sandbox"] });
}

/** Renders one slide to `out` (.png or .jpg). */
export async function renderSlide(inp: SlideInput, out: string,
  browser?: Browser, fam?: FamilyDef): Promise<Rendered> {
  const { w, h } = MARKETING_SHAPES[inp.shape];
  const b = browser ?? await launch();
  try {
    const page = await b.newPage({ viewport: { width: w, height: h } });
    await page.setContent(fam ? pageOf(inp, fam) : pageOf(inp),
      { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    const overflow = await page.evaluate(AUDIT) as string[];
    const jpg = /\.jpe?g$/i.test(out);
    await page.screenshot({ path: out, type: jpg ? "jpeg" : "png",
      ...(jpg ? { quality: 93 } : {}) });
    await page.close();
    return { file: out, width: w, height: h, overflow };
  } finally {
    if (!browser) await b.close();
  }
}
