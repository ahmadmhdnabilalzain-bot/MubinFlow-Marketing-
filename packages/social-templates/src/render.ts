// A page through Chromium to a picture at the network's exact size, and
// a check in the page that no text spills out of its box.
import { assertNothingDrawn } from "./drawn";
import { chromium, type Browser } from "playwright-core";
import { findChromium } from "@payroll/marketing-site-look";
import { pageOf } from "./page";
import { MARKETING_SHAPES, type FamilyDef, type Rendered, type SlideInput }
  from "./types";

/** What must hold in every slide: text stays 24 px inside the edge,
 * text blocks never overlap, a headline does not outgrow its box, and
 * a story keeps its words out of the bands the app covers (250 px at
 * the top, 340 at the bottom), and no text is set under 26 px (body
 * copy under 30), the least a phone screen reads, and every word is
 * on top, not hidden under a picture or a scrim. Pictures and marked
 * bleeds are exempt. */
const AUDIT = `(() => {
  const out = [], M = 24;
  const W = innerWidth, H = document.documentElement.clientHeight;
  const story = document.body.classList.contains("role-story");
  const name = (e) => e.tagName.toLowerCase() + (e.className ?
    "." + String(e.className).split(" ")[0] : "");
  // A headline's run spans (.rn) are one block with their parent: the
  // block is measured, the spans inside it are not blocks of their own.
  const leaves = [...document.querySelectorAll(".s *")].filter((e) =>
    !e.closest(".ph,.bleed,svg,.rn") && e.textContent &&
    e.textContent.trim() && [...e.children].every((c) =>
      c.classList.contains("rn")));
  for (const e of leaves) {
    const r = e.getBoundingClientRect();
    if (!r.width) continue;
    if (r.left < M || r.right > W - M || r.top < M || r.bottom > H - M) {
      out.push(name(e) + " leaves the slide");
    }
    const t = document.elementFromPoint(Math.min(W - 1, Math.max(0,
      (r.left + r.right) / 2)), Math.min(H - 1, Math.max(0,
      (r.top + r.bottom) / 2)));
    if (t && !e.contains(t)) out.push(name(e) + " is hidden under " + name(t));
    const fs = parseFloat(getComputedStyle(e).fontSize);
    if (fs < 26) out.push(name(e) + " is set at " + Math.round(fs) + " px");
    if (e.classList.contains("b") && fs < 30) {
      out.push(name(e) + " (body) is set at " + Math.round(fs) + " px");
    }
    if (story && !e.closest(".bleed") && (r.top < 244 || r.bottom > H - 334)) {
      out.push(name(e) + " is inside the story's covered bands");
    }
  }
  const box = (e) => e.getBoundingClientRect();
  for (let i = 0; i < leaves.length; i++) for (let j = i + 1;
    j < leaves.length; j++) {
    const a = box(leaves[i]), b = box(leaves[j]);
    const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    if (w > 6 && h > 6) {
      out.push(name(leaves[i]) + " overlaps " + name(leaves[j]));
    }
  }
  // A marker is judged by the box it paints: when its background is a
  // band (Arabic), that band, not the font's taller content area (an Arabic
  // marker with no band is judged by its whole box). It must clear every
  // other marker, text block and picture. A Latin marker fills its line
  // box and is not judged here.
  const paint = (e, r) => {
    const cs = getComputedStyle(e), sz = cs.backgroundSize.split(" ")[1];
    const h = parseFloat(sz);
    if (!sz || !(h > 0) || sz.endsWith("%")) {
      return document.documentElement.dir === "rtl" ? r : null;
    }
    const y = (parseFloat(cs.backgroundPositionY) || 0) / 100;
    const top = r.top + (r.height - h) * y;
    return { left: r.left, right: r.right, top, bottom: top + h };
  };
  const marks = [...document.querySelectorAll(".s .r-m")].flatMap((e) =>
    [...e.getClientRects()].map((r) => ({ e, r: paint(e, r) })))
    .filter((m) => m.r);
  const hit = (a, b) => Math.min(a.right, b.right) - Math.max(a.left,
    b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0;
  const others = [...leaves.filter((l) => !l.querySelector(".r-m")),
    ...[...document.querySelectorAll(".s .ph,.s .cut,.s img,.s .bgp")]
      .filter((p) => { const q = p.getBoundingClientRect();   // a picture
        return q.width * q.height < W * H * 0.5; })];   // behind it all is fine
  marks.forEach((m, i) => {
    if (marks.some((n, j) => j > i && hit(m.r, n.r))) {
      out.push("marker box overlaps another marker box");
    }
    for (const o of others) if (hit(m.r, o.getBoundingClientRect())) {
      out.push("marker box overlaps " + name(o));
    }
  });
  const fit = [...document.querySelectorAll("[data-fit]")];
  for (const e of fit) {
    const fs = parseFloat(getComputedStyle(e).fontSize);
    if (e.scrollHeight > e.clientHeight + fs * 0.45 ||
      e.scrollWidth > e.clientWidth + 2) {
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
  assertNothingDrawn(inp);
  const { w, h } = MARKETING_SHAPES[inp.shape];
  const b = browser ?? await launch();
  try {
    const page = await b.newPage({ viewport: { width: w, height: h } });
    try {
      await page.setContent(fam ? pageOf(inp, fam) : pageOf(inp),
        { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      const overflow = await page.evaluate(AUDIT) as string[];
      const jpg = /\.jpe?g$/i.test(out);
      await page.screenshot({ path: out, type: jpg ? "jpeg" : "png",
        ...(jpg ? { quality: 93 } : {}) });
      return { file: out, width: w, height: h, overflow };
    } finally { await page.close(); }
  } finally {
    if (!browser) await b.close();
  }
}
