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
import { width } from "./typeset";

const W = 210, H = 297, MARGIN = 18;
const esc = (s: string): string => s.replace(/&/g, "&amp;")
  .replace(/</g, "&lt;").replace(/>/g, "&gt;");

export type Justified = { lines: number; bars: number; short: number };

function lockup(id: Identity, v: View, hPx: number): string {
  const k = lockupItems(id, v.lang, 0, 0, hPx, undefined, false);
  return svgOf(k.items, k.width, hPx);
}

function body(t: Tokens, v: View, text: string, size: number,
  stats: Justified): string {
  const colW = pxOfMm(W - 2 * MARGIN);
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
    `font-size:${size}px;line-height:1.6">${esc(f.text)}</div>`).join("");
}

function heading(t: Tokens, text: string): string {
  return `<div style="font-size:20px;color:${t.primary};` +
    `margin:26px 0 8px">${esc(text)}</div>` +
    `<div style="width:40px;height:3px;background:${t.accent};` +
    `margin-bottom:12px"></div>`;
}

function rows(t: Tokens, v: View): string {
  return contactRows(v).map(([k, val]) =>
    `<div style="display:flex;width:100%;font-size:14px;line-height:1.7">` +
    `<div style="width:170px;color:${t.primary}">${esc(k)}</div>` +
    `<div dir="${/[؀-ۿ]/.test(val) ? "rtl" : "ltr"}" ` +
    `style="text-align:${v.dir === "rtl" ? "right" : "left"}">` +
    `${esc(val)}</div></div>`)
    .join("");
}

/** One A4 page of the profile as HTML. */
export function pageHtml(id: Identity, v: View, stats: Justified): string {
  const t = tokensOf(id);
  const band = onGround(t, t.primary);
  const list = v.services.map((s) => `<div style="font-size:15px;` +
    `line-height:1.7">${esc(s)}</div>`).join("");
  return `<div dir="${v.dir}" lang="${v.lang}" style="display:flex;` +
    `flex-direction:column;width:${pxOfMm(W)}px;height:${pxOfMm(H)}px;` +
    `background:${t.paper};color:${t.ink};` +
    `padding:${pxOfMm(MARGIN)}px;` +
    `align-items:stretch">` +
    `<div style="display:flex">${lockup(id, v, 44)}</div>` +
    `<div style="display:flex;width:100%;background:${t.primary};` +
    `color:${band};font-size:32px;padding:30px 24px;margin-top:28px">` +
    `${esc(label("profile", v.lang))}</div>` +
    `<div style="font-size:22px;color:${t.primary};margin-top:22px">` +
    `${esc(v.name)}</div>` +
    heading(t, label("about", v.lang)) +
    body(t, v, v.about, 15, stats) +
    heading(t, label("services", v.lang)) + list +
    heading(t, label("contact", v.lang)) + rows(t, v) + `</div>`;
}

export type Profile = { pdf: Buffer; pages: number;
  justified: Justified };

/** English page then Arabic page, one PDF. Both views must be built
 *  from the same signed sheet. */
export async function bilingualProfile(id: Identity, en: View, ar: View,
  date: string): Promise<Profile> {
  const t = tokensOf(id), stats: Justified = { lines: 0, bars: 0,
    short: 0 };
  const fonts = fontsFor(t.body, t.heading);
  const doc = await PDFDocument.create();
  for (const v of [en, ar]) {
    const one = await htmlToPdf(pageHtml(id, v, stats), fonts, W, H);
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
