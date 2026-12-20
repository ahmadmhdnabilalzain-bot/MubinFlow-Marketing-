// Trend-native posts (cap map T14): a caption over a picture, and a
// two-by-two reaction grid. Not a family: it has its own CSS and its own
// render call, and builds one family per post so the layout is drawn for
// that post's shape and language. Feed shapes only (1:1, 4:5), and every
// word stays inside the profile grid's 3:4 crop, so a post reads the same
// in the feed and on the grid. No real person is ever named: the caption
// and the labels are refused when they carry a name, a title, a handle.
import fs from "node:fs";
import { chromium, type Browser } from "playwright-core";
import { findChromium } from "@payroll/marketing-site-look";
import { checkBrand, mix, tokensOf } from "./colour";
import { digitsFor, esc, fitPx, hasArabic } from "./fit";
import { pageOf } from "./page";
import { launch } from "./render";
import { assertPictureTag } from "./tag";
import type { Box, FamilyDef, Lang, Rendered, SlideInput, SocialBrand }
  from "./types";

export const TREND_SHAPES = ["1:1", "4:5"] as const;
export type TrendShape = (typeof TREND_SHAPES)[number];
export type TrendFormat = "caption" | "grid";
export const TREND_LIMITS = { caption: 70, reply: 60, label: 24 } as const;

/** Where the 3:4 profile-grid crop cuts a feed post (px from the left;
 * the right edge is the mirror). Words stay inside it. */
export const FEED_CROP: Record<TrendShape, { l: number; r: number }> = {
  "1:1": { l: 135, r: 945 }, "4:5": { l: 34, r: 1046 } };

export interface TrendCell { label: string; photo?: string | null }

export interface TrendInput {
  format: TrendFormat;
  shape: TrendShape;
  lang: Lang;
  brand: SocialBrand;
  /** The caption (caption format) or the title line (grid). */
  caption: string;
  /** Caption format: one reply line on the picture. */
  reply?: string;
  /** Caption format: the picture as a file path. */
  photo?: string | null;
  /** Grid format: exactly four cells. */
  cells?: TrendCell[];
  /** When set, every picture must carry this business tag (4og). */
  business?: string;
  /** Capitalised phrases that are places or products, not people. */
  allowNames?: string[];
  /** Real names to refuse outright. */
  avoidNames?: string[];
}

const TITLES_EN = new RegExp("\\b(sheikh|sheikha|shaikh|mr|mrs|ms|dr|"
  + "prof|professor|prince|princess|hh|president|minister)\\b", "i");
const TITLES_AR = new RegExp("(الشيخ|الشيخة|السيد|السيدة|الدكتور|"
  + "الدكتورة|الأستاذ|الأستاذة|سمو|معالي|الأمير|الأميرة)");
const CAP_RUN = /(?:\p{Lu}\p{Ll}+)(?:\s+\p{Lu}\p{Ll}+)+/gu;

/** Why a text may name a real person, or null. A heuristic, not a
 * register: a title, a handle, a listed name, or a run of capitalised
 * words (unless the line is in Title Case throughout, or allowed). */
export function realNameIn(text: string, o: { brand: SocialBrand;
  allowNames?: string[]; avoidNames?: string[] }): string | null {
  let t = text.replace(/@[\p{L}\p{N}_][\p{L}\p{N}_.]*/gu, (m) => m.toLowerCase()
    === (o.brand.handle ?? "").toLowerCase() ? "" : m);
  if (/@[\p{L}\p{N}_]/u.test(t)) return "a handle (@name)";
  for (const n of o.avoidNames ?? []) {
    if (n && t.toLowerCase().includes(n.toLowerCase())) return n;
  }
  const m = TITLES_EN.exec(t) ?? TITLES_AR.exec(t);
  if (m) return `the title "${m[0]}"`;
  for (const a of [o.brand.name, ...(o.allowNames ?? [])]) {
    if (!a.trim()) continue;       // "" would split the text at every letter
    t = t.split(new RegExp(a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"))
      .join(" ");
  }
  const words = text.split(/\s+/).filter((w) => w.length > 3);
  const caps = words.filter((w) => /^\p{Lu}/u.test(w)).length;
  if (words.length > 1 && caps / words.length >= 0.7) return null;
  const run = t.match(CAP_RUN);
  return run ? `"${run[0]}"` : null;
}

function checkText(inp: TrendInput, s: string, what: string, max: number):
void {
  if (!s.trim()) throw new Error(`trend: the ${what} is empty`);
  if (s.length > max) {
    throw new Error(`trend: the ${what} is ${s.length} characters, `
      + `the limit is ${max}`);
  }
  if ((inp.lang === "ar") !== hasArabic(s)) {
    throw new Error(`trend: the ${what} is not in ${inp.lang === "ar"
      ? "Arabic" : "English"}`);
  }
  const why = realNameIn(s, inp);
  if (why) {
    throw new Error(`trend: the ${what} names a real person (${why}); `
      + `a trend post never does. Rephrase, or list a place or product `
      + `in allowNames`);
  }
}

/** Refuses what the layouts were not drawn for; says which and why. */
export function checkTrend(inp: TrendInput): void {
  if (!(TREND_SHAPES as readonly string[]).includes(inp.shape)) {
    throw new Error(`trend: ${inp.shape} is not a feed shape (1:1, 4:5)`);
  }
  checkBrand(inp.brand);
  checkText(inp, inp.caption, "caption", TREND_LIMITS.caption);
  if (inp.format === "caption") {
    if (inp.reply) checkText(inp, inp.reply, "reply", TREND_LIMITS.reply);
    return;
  }
  if (inp.cells?.length !== 4) {
    throw new Error("trend: a reaction grid needs exactly four cells");
  }
  inp.cells.forEach((c, i) =>
    checkText(inp, c.label, `label ${i + 1}`, TREND_LIMITS.label));
}

const brace = (s: string) => s.replace(/\{/g, "&#123;")
  .replace(/\}/g, "&#125;");
const text = (inp: TrendInput, s: string) =>
  brace(esc(digitsFor(inp.lang, s)));

const css = `
.fam-trend{--hw:800;--lh:1.1;--hls:-.01em}
.fam-trend .s{background:var(--g)}
.fam-trend .band{background:var(--g);color:var(--i);padding-top:56px;
  padding-bottom:44px;padding-inline:var(--px)}
.fam-trend .pic{position:relative;flex:1}
.fam-trend .full{position:absolute;inset:0}
.fam-trend .chip{position:absolute;bottom:40px;inset-inline-start:var(--px);
  background:var(--g);color:var(--i);padding:12px 26px;border-radius:999px}
.fam-trend .reply{position:absolute;bottom:150px;inset-inline:var(--px);
  color:#fff;font:800 44px/1.2 var(--fd);text-wrap:balance}
.fam-trend .grid{flex:1;display:grid;grid-template-columns:1fr 1fr;
  grid-template-rows:1fr 1fr;gap:12px;padding-inline:var(--gx)}
.fam-trend .cell{position:relative;border-radius:22px;overflow:hidden}
.fam-trend .lab{position:absolute;inset-inline:16px;bottom:16px;
  background:var(--g);color:var(--i);padding:10px 14px;border-radius:16px;
  text-align:center;font-family:var(--fd);font-weight:800;line-height:1.2;
  display:block}
.fam-trend .foot{display:flex;justify-content:center;padding:22px 0 30px}
`;

function bgOf(photo: string | null | undefined, inp: TrendInput, n = 0):
string {
  if (photo) {
    if (inp.business) assertPictureTag(photo, inp.business);
    const ext = photo.toLowerCase().endsWith(".png") ? "png" : "jpeg";
    return `background-image:url(data:image/${ext};base64,`
      + `${fs.readFileSync(photo).toString("base64")})`;
  }
  const t = tokensOf(inp.brand);
  return `background-image:linear-gradient(${150 + n * 40}deg,`
    + `${mix(t.g, t.a, 0.2 + n * 0.12)},${mix(t.g, t.i, 0.16)})`;
}

function bodyOf(inp: TrendInput, px: number, w: number): string {
  const bx = (max: number, lines: number): Box => ({ w, lines, max, min: 28 });
  if (inp.format === "caption") {
    const rs = inp.reply ? fitPx(inp.reply, bx(52, 2), inp.lang) : 0;
    const rep = inp.reply ? `<i class="scrim-b"></i><p class="reply" data-fit`
      + ` style="font-size:${rs}px">${text(inp, inp.reply)}</p>` : "";
    return `<div class="s"><div class="band"><h1 data-fit>{headline}</h1>`
      + `</div><div class="pic"><i class="ph full" style="{bg}"></i>${rep}`
      + `<span class="chip">{brand}</span></div></div>`;
  }
  const cw = Math.floor((1080 - 2 * px - 12) / 2) - 32;
  const cells = (inp.cells ?? []).map((c, i) => {
    const fs = fitPx(c.label, { w: cw - 28, lines: 2, max: 40, min: 28 },
      inp.lang);
    return `<div class="cell"><i class="ph full" style="`
      + `${bgOf(c.photo, inp, i)}"></i><span class="lab" data-fit style=`
      + `"font-size:${fs}px">${text(inp, c.label)}</span></div>`;
  }).join("");
  return `<div class="s"><div class="band"><h1 data-fit>{headline}</h1>`
    + `</div><div class="grid">${cells}</div><div class="foot">{brand}`
    + `</div></div>`;
}

/** The family drawn for one post: boxes and layout for its shape. */
function familyOf(inp: TrendInput): FamilyDef {
  const crop = FEED_CROP[inp.shape];
  const px = Math.max(crop.l + 24, 48), gx = crop.l;
  const box: Box = { w: 1080 - 2 * px, lines: 3, max: 84, min: 46 };
  const html = bodyOf(inp, gx, 1080 - 2 * px);
  const vars = `.fam-trend{--px:${px}px;--gx:${gx}px}`;
  return { id: "trend", sector: "hospitality", look: "trend caption",
    latin: "bricolage", arabic: "kufi", css: vars + css,
    boxes: { post: box, cover: box, inner: box, closing: box, story: box },
    html: { post: html, cover: html, inner: html, closing: html,
      story: html } };
}

/** One trend post as one HTML page (pure: no browser). */
export function trendPageOf(inp: TrendInput): string {
  checkTrend(inp);
  const slide: SlideInput = { role: "post", shape: inp.shape,
    lang: inp.lang, brand: inp.brand, family: "trend",
    copy: { headline: inp.caption }, photo: inp.photo ?? null,
    ...(inp.business ? { business: inp.business } : {}),
    index: 1, total: 1 };
  return pageOf(slide, familyOf(inp));
}

/** What must hold: no word outside the feed crop or 24 px of the top and
 * bottom edge, none under 26 px, none hidden, none over another, and no
 * fitted text spilling its box. */
export const trendAudit = (crop: { l: number; r: number }): string =>
  `(() => {
  const out = [], C = ${JSON.stringify(crop)}, M = 24;
  const H = document.documentElement.clientHeight;
  const name = (e) => e.tagName.toLowerCase() + (e.className ?
    "." + String(e.className).split(" ")[0] : "");
  const leaves = [...document.querySelectorAll(".s *")].filter((e) =>
    !e.closest("svg") && e.textContent && e.textContent.trim() &&
    !e.children.length);
  for (const e of leaves) {
    const r = e.getBoundingClientRect();
    if (r.left < C.l - 0.5 || r.right > C.r + 0.5 || r.top < M ||
      r.bottom > H - M) out.push(name(e) + " leaves the feed crop");
    const t = document.elementFromPoint((r.left + r.right) / 2,
      (r.top + r.bottom) / 2);
    if (t && !e.contains(t)) out.push(name(e) + " is hidden under " +
      name(t));
    if (parseFloat(getComputedStyle(e).fontSize) < 26) {
      out.push(name(e) + " is set under 26 px");
    }
  }
  for (let i = 0; i < leaves.length; i++) for (let j = i + 1;
    j < leaves.length; j++) {
    const a = leaves[i].getBoundingClientRect();
    const b = leaves[j].getBoundingClientRect();
    if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 6 &&
      Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 6) {
      out.push(name(leaves[i]) + " overlaps " + name(leaves[j]));
    }
  }
  for (const e of document.querySelectorAll("[data-fit]")) {
    const fs = parseFloat(getComputedStyle(e).fontSize);
    if (e.scrollHeight > e.clientHeight + fs * 0.45 ||
      e.scrollWidth > e.clientWidth + 2) out.push(name(e) + " spills");
  }
  return out;
})()`;

/** Renders one trend post to `out` (.png or .jpg) at 1080 wide. */
export async function renderTrend(inp: TrendInput, out: string,
  browser?: Browser): Promise<Rendered> {
  const html = trendPageOf(inp);
  const h = inp.shape === "1:1" ? 1080 : 1350;
  const b = browser ?? await launch();
  try {
    const page = await b.newPage({ viewport: { width: 1080, height: h } });
    try {
      await page.setContent(html, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      const audit = trendAudit(FEED_CROP[inp.shape]);
      const overflow = await page.evaluate(audit) as string[];
      const jpg = /\.jpe?g$/i.test(out);
      await page.screenshot({ path: out, type: jpg ? "jpeg" : "png",
        ...(jpg ? { quality: 93 } : {}) });
      return { file: out, width: 1080, height: h, overflow };
    } finally { await page.close(); }
  } finally {
    if (!browser) await b.close();
  }
}

/** Runs the audit on any page (the tests prove it catches a fault). */
export async function auditHtml(html: string, shape: TrendShape):
Promise<string[]> {
  const exe = findChromium();
  if (!exe) throw new Error("trend: no Chromium to audit with");
  const b = await chromium.launch({ executablePath: exe,
    args: ["--no-sandbox"] });
  try {
    const page = await b.newPage({ viewport: { width: 1080,
      height: shape === "1:1" ? 1080 : 1350 } });
    await page.setContent(html, { waitUntil: "load" });
    return await page.evaluate(trendAudit(FEED_CROP[shape])) as string[];
  } finally { await b.close(); }
}
