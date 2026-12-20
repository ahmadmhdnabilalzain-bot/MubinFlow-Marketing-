// The bilingual profile written in HTML and CSS and set by Takumi:
// page one English left to right, page two Arabic right to left,
// each built natively from its own gated view. Arabic body text is
// justified with kashida (kashida.ts); a line the font cannot stretch
// to the column stays ragged and is counted, never faked.
import { PDFDocument } from "pdf-lib";
import type { Identity } from "@payroll/marketing-brand-kit";
import { type Tokens, tokensOf } from "./design";
import { contactRows } from "./content";
import type { View } from "./gate";
import { label } from "./labels";
import { justifyParagraph } from "./kashida";
import { lockupItems } from "./page";
import { fontsFor, htmlToPdf, pxOfMm, svgOf } from "./takumi";
import { width } from "./typeset";

const W = 210, H = 297;
const esc = (s: string): string => s.replace(/&/g, "&amp;")
  .replace(/</g, "&lt;").replace(/>/g, "&gt;");

export type Justified = { lines: number; bars: number; short: number };

function lockup(id: Identity, v: View, hPx: number,
  reversed?: string): string {
  const k = lockupItems(id, v.lang, 0, 0, hPx, reversed, false);
  return svgOf(k.items, k.width, hPx);
}

const PAD = 54, SIDE = 232, GAP = 44, COVER = 400, STRIP = 110;
/** With no picture yet the cover is shorter: the lockup, large. */
const BARE = 300;
const rgba = (hex: string, a: number): string => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
};
/** The one divider: a faint half-point hairline (docs/standards/ui-bans). */
const hair = (t: Tokens): string => `0.5px solid ${rgba(t.ink, 0.22)}`;

function body(t: Tokens, v: View, text: string, size: number,
  stats: Justified, colW: number): string {
  const measure = (s: string): number => width(t.body, s, size);
  if (v.dir !== "rtl") {
    return `<div style="font-size:${size}px;line-height:1.5">` +
      `${esc(text)}</div>`;
  }
  const fits = justifyParagraph(text, colW - 1, measure);
  stats.lines += fits.length;
  stats.bars += fits.reduce((a, f) => a + f.bars, 0);
  stats.short += fits.filter((f) => f.short).length;
  return fits.map((f) => `<div style="white-space:nowrap;` +
    `font-size:${size}px;line-height:1.65">${esc(f.text)}</div>`).join("");
}

/** A section label: small type over a hairline, no ornament. */
function label2(t: Tokens, text: string): string {
  return `<div style="display:flex;border-top:${hair(t)};padding-top:10px;` +
    `margin:34px 0 12px;font-size:13px;color:${t.primary}">` +
    `${esc(text)}</div>`;
}

function services(t: Tokens, v: View): string {
  return v.services.map((s, i) => `<div style="display:flex;gap:16px;` +
    `padding:10px 0;border-bottom:${hair(t)};font-size:16px;` +
    `line-height:1.4"><div style="color:${t.primary};width:24px">` +
    `${String(i + 1).padStart(2, "0")}</div>` +
    `<div style="flex:1">${esc(s)}</div></div>`).join("");
}

/** The contact facts as type and space: label over value, hairlines. */
function facts(t: Tokens, v: View): string {
  const items = contactRows(v).map(([k, val]) =>
    `<div style="display:flex;flex-direction:column;padding:6px 0;` +
    `border-bottom:${hair(t)}"><div style="font-size:11px;` +
    `color:${t.primary}">${esc(k)}</div>` +
    `<div dir="${/[؀-ۿ]/.test(val) ? "rtl" : "ltr"}" ` +
    `style="font-size:13px;line-height:1.4;text-align:` +
    `${v.dir === "rtl" ? "right" : "left"}">${esc(val)}</div></div>`)
    .join("");
  return `<div style="display:flex;flex-direction:column;width:${SIDE}px">` +
    `<div style="font-size:13px;color:${t.primary};padding-bottom:10px;` +
    `border-bottom:${hair(t)}">${esc(label("contact", v.lang))}</div>` +
    `${items}</div>`;
}

export type Look = { hero?: string; detail?: string };

const photoBox = (src: string, w: number, h: number): string =>
  `<img src="${src}" style="width:${w}px;height:${h}px;` +
  `object-fit:cover;object-position:50% 58%"/>`;

/** The top of the page: the client's picture edge to edge, or, with no
 * picture yet, the lockup set large on the paper. */
function cover(id: Identity, v: View, t: Tokens, pw: number,
  look: Look): string {
  if (look.hero) return photoBox(look.hero, pw, COVER);
  return `<div style="display:flex;width:${pw}px;height:${BARE}px;` +
    `padding:${PAD}px;align-items:flex-end">` +
    `<div style="display:flex">${lockup(id, v, 120)}</div></div>`;
}

function masthead(id: Identity, v: View, t: Tokens): string {
  return `<div style="display:flex;justify-content:space-between;` +
    `align-items:center;padding:24px ${PAD}px 0">` +
    `<div style="display:flex">${lockup(id, v, 40)}</div>` +
    `<div style="font-size:13px;color:${t.primary}">` +
    `${esc(label("profile", v.lang))}</div></div>`;
}

function foot(t: Tokens, v: View, pw: number, look: Look): string {
  if (look.detail) return photoBox(look.detail, pw, STRIP);
  return `<div style="display:flex;padding:0 ${PAD}px 34px;font-size:11px;` +
    `color:${rgba(t.ink, 0.7)}">${esc(v.name)}</div>`;
}

/** One A4 page of the profile as HTML. */
export function pageHtml(id: Identity, v: View, stats: Justified,
  look: Look = {}): string {
  const t = tokensOf(id), pw = Math.round(pxOfMm(W));
  const colW = pw - 2 * PAD - GAP - SIDE;
  return `<div dir="${v.dir}" lang="${v.lang}" style="display:flex;` +
    `flex-direction:column;width:${pw}px;height:${pxOfMm(H)}px;` +
    `background:${t.paper};color:${t.ink}">` +
    cover(id, v, t, pw, look) + masthead(id, v, t) +
    `<div style="display:flex;flex:1;gap:${GAP}px;padding:6px ${PAD}px 0">` +
    `<div style="display:flex;flex:1;flex-direction:column">` +
    label2(t, label("about", v.lang)) +
    body(t, v, v.about, 21, stats, colW) +
    label2(t, label("services", v.lang)) + services(t, v) + `</div>` +
    `<div style="display:flex;padding-top:34px">${facts(t, v)}</div>` +
    `</div>${foot(t, v, pw, look)}</div>`;
}

export type Profile = { pdf: Buffer; pages: number;
  justified: Justified };

/** English page then Arabic page, one PDF. Both views must be built
 *  from the same signed sheet. */
export async function bilingualProfile(id: Identity, en: View, ar: View,
  date: string, look: Look = {}): Promise<Profile> {
  const t = tokensOf(id), stats: Justified = { lines: 0, bars: 0,
    short: 0 };
  const fonts = fontsFor(t.body, t.heading);
  const doc = await PDFDocument.create();
  for (const v of [en, ar]) {
    const one = await htmlToPdf(pageHtml(id, v, stats, look), fonts, W, H);
    const src = await PDFDocument.load(one);
    const [pg] = await doc.copyPages(src, [0]);
    doc.addPage(pg!);
  }
  doc.setTitle(`${en.name}: ${label("profile", "en")}`);
  doc.setAuthor(en.name);
  doc.setSubject(`${label("profile", "en")} / ${label("profile", "ar")}`);
  doc.setCreationDate(new Date(`${date}T00:00:00Z`));
  doc.setModificationDate(new Date(`${date}T00:00:00Z`));
  return { pdf: Buffer.from(await doc.save()),
    pages: doc.getPageCount(), justified: stats };
}
