// The bilingual profile written in HTML and CSS and set by Takumi:
// page one English left to right, page two Arabic right to left,
// each built natively from its own gated view. Arabic body text is
// justified with kashida (kashida.ts); a line the font cannot stretch
// to the column stays ragged and is counted, never faked.
import { PDFDocument } from "pdf-lib";
import type { Identity } from "@payroll/marketing-brand-kit";
import { type Tokens, onGround, tokensOf } from "./design";
import { contactRows } from "./content";
import type { View } from "./gate";
import { label } from "./labels";
import { justifyParagraph } from "./kashida";
import { lockupItems } from "./page";
import { fontsFor, htmlToPdf, pxOfMm, svgOf } from "./takumi";
import { dataUri, devicePng } from "./look";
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

const HERO = 400, PAD = 54, SIDE = 250, GAP = 36;
const rgba = (hex: string, a: number): string => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
};

function body(t: Tokens, v: View, text: string, size: number,
  stats: Justified, colW: number): string {
  const measure = (s: string): number => width(t.body, s, size);
  if (v.dir !== "rtl") {
    return `<div style="font-size:${size}px;line-height:1.6">` +
      `${esc(text)}</div>`;
  }
  const fits = justifyParagraph(text, colW - 1, measure);
  stats.lines += fits.length;
  stats.bars += fits.reduce((a, f) => a + f.bars, 0);
  stats.short += fits.filter((f) => f.short).length;
  return fits.map((f) => `<div style="white-space:nowrap;` +
    `font-size:${size}px;line-height:1.7">${esc(f.text)}</div>`).join("");
}

function kicker(t: Tokens, text: string): string {
  return `<div style="display:flex;align-items:center;gap:10px;` +
    `margin:26px 0 12px"><div style="width:26px;height:4px;` +
    `background:${t.accent}"></div><div style="font-size:15px;` +
    `color:${t.primary}">${esc(text)}</div></div>`;
}

function services(t: Tokens, v: View): string {
  return v.services.map((s, i) => `<div style="display:flex;gap:14px;` +
    `padding:9px 0;border-bottom:1px solid ${rgba(t.ink, 0.15)};` +
    `font-size:15px;line-height:1.45"><div style="color:${t.accent};` +
    `width:26px">${String(i + 1).padStart(2, "0")}</div>` +
    `<div style="flex:1">${esc(s)}</div></div>`).join("");
}

function facts(t: Tokens, v: View): string {
  const items = contactRows(v).map(([k, val]) =>
    `<div style="display:flex;flex-direction:column;margin-bottom:13px">` +
    `<div style="font-size:11px;color:${t.primary}">${esc(k)}</div>` +
    `<div dir="${/[؀-ۿ]/.test(val) ? "rtl" : "ltr"}" ` +
    `style="font-size:13px;line-height:1.4;text-align:` +
    `${v.dir === "rtl" ? "right" : "left"}">${esc(val)}</div></div>`)
    .join("");
  return `<div style="display:flex;flex-direction:column;width:${SIDE}px;` +
    `padding:24px;background:${rgba(t.primary, 0.08)};` +
    `border-radius:14px;border-top:5px solid ${t.accent}">` +
    `<div style="font-size:17px;color:${t.primary};margin-bottom:16px">` +
    `${esc(label("contact", v.lang))}</div>${items}</div>`;
}

export type Look = { hero?: string };

/** One A4 page of the profile as HTML. */
export function pageHtml(id: Identity, v: View, stats: Justified,
  look: Look = {}): string {
  const t = tokensOf(id), pw = pxOfMm(W), band = onGround(t, t.primary);
  const dev = dataUri("image/png", devicePng(id, "orbit",
    Math.round(pw), HERO, t.primary, 0.22));
  const colW = pw - 2 * PAD - GAP - SIDE;
  const photo = look.hero ? `<img src="${look.hero}" style="width:` +
    `${Math.round(pw * 0.4)}px;height:${HERO}px;object-fit:cover"/>` : "";
  return `<div dir="${v.dir}" lang="${v.lang}" style="display:flex;` +
    `flex-direction:column;width:${pw}px;height:${pxOfMm(H)}px;` +
    `background:${t.paper};color:${t.ink}">` +
    `<div style="display:flex;width:100%;height:${HERO}px;` +
    `background-color:${t.primary};background-image:url(${dev});` +
    `background-size:${Math.round(pw)}px ${HERO}px;color:${band}">` +
    `<div style="display:flex;flex:1;flex-direction:column;` +
    `justify-content:space-between;padding:${PAD}px">` +
    `<div style="display:flex">${lockup(id, v, 46, band)}</div><div ` +
    `style="display:flex;flex-direction:column"><div style="width:54px;` +
    `height:5px;background:${t.accent};margin-bottom:22px"></div>` +
    `<div style="font-size:50px;line-height:1.05">` +
    `${esc(label("profile", v.lang))}</div><div style="font-size:23px;` +
    `margin-top:14px">${esc(v.name)}</div></div></div>${photo}</div>` +
    `<div style="width:100%;height:7px;background:${t.accent}"></div>` +
    `<div style="display:flex;flex:1;gap:${GAP}px;padding:6px ${PAD}px ` +
    `${PAD}px">` +
    `<div style="display:flex;flex:1;flex-direction:column">` +
    kicker(t, label("about", v.lang)) +
    body(t, v, v.about, 15, stats, colW) +
    kicker(t, label("services", v.lang)) + services(t, v) + `</div>` +
    `<div style="display:flex;padding-top:26px">${facts(t, v)}</div>` +
    `</div></div>`;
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
