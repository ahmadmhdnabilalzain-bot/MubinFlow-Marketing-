// Business card face and letterhead as HTML and CSS, set by Takumi.
// Same gated view, same palette tokens as the outline pieces; the
// card is also rendered to PNG for a screen proof.
import type { Identity } from "@payroll/marketing-brand-kit";
import { tokensOf } from "./design";
import type { View } from "./gate";
import { label } from "./labels";
import { lockupItems } from "./page";
import { fontsFor, htmlToPdf, htmlToPng, pxOfMm, svgOf } from "./takumi";

const esc = (s: string): string => s.replace(/&/g, "&amp;")
  .replace(/</g, "&lt;");
const dirOf = (s: string): string =>
  /[؀-ۿ]/.test(s) ? "rtl" : "ltr";

export const CARD_MM: [number, number] = [85, 55];
export const A4_MM: [number, number] = [210, 297];

function mark(id: Identity, v: View, hPx: number): string {
  const k = lockupItems(id, v.lang, 0, 0, hPx);
  return svgOf(k.items, k.width, hPx);
}

export type CardQr = { svg: string; sideMm: number };

/** The QR as an inline SVG sized in CSS px, in the corner opposite
 *  the text. */
function qrBox(v: View, q: CardQr): string {
  const px = Math.round(pxOfMm(q.sideMm)), at = pxOfMm(5);
  const side = v.dir === "rtl" ? "left" : "right";
  const svg = q.svg.replace(/ width="[\d.]+" height="[\d.]+"/,
    ` width="${px}" height="${px}"`);
  return `<div style="position:absolute;bottom:${at}px;${side}:${at}px;` +
    `width:${px}px;height:${px}px;display:flex">${svg}</div>`;
}

export function cardHtml(id: Identity, v: View, i: number,
  qr?: CardQr): string {
  const t = tokensOf(id), p = v.people[i]!;
  const side = v.dir === "rtl" ? "right" : "left";
  const [w, h] = CARD_MM.map(pxOfMm) as [number, number];
  const rows = [p.phone ?? v.phones[0]!, p.email ?? v.email, v.web ?? ""]
    .filter(Boolean).map((r) => `<div dir="${dirOf(r)}" ` +
      `style="font-size:9px;line-height:1.5;text-align:${side}">` +
      `${esc(r)}</div>`).join("");
  return `<div dir="${v.dir}" lang="${v.lang}" style="display:flex;` +
    `flex-direction:column;width:${w}px;height:${h}px;` +
    `background:${t.paper};color:${t.ink};padding:${pxOfMm(7)}px;` +
    `align-items:stretch">` +
    `<div style="display:flex">${mark(id, v, 34)}</div>` +
    `<div style="font-size:15px;color:${t.primary};margin-top:14px">` +
    `${esc(p.name)}</div>` +
    `<div style="font-size:10px;margin-bottom:8px">${esc(p.title)}</div>` +
    `${rows}${qr ? qrBox(v, qr) : ""}</div>`;
}

export function letterheadHtml(id: Identity, v: View): string {
  const t = tokensOf(id);
  const [w, h] = A4_MM.map(pxOfMm) as [number, number];
  const bits = [v.name, v.address, v.phones[0], v.email, v.web]
    .filter((s): s is string => !!s).join("  |  ");
  const legal = [v.licence && `${label("licence", v.lang)}: ${v.licence}`,
    v.trn && `${label("trn", v.lang)}: ${v.trn}`].filter(Boolean)
    .join("  |  ");
  return `<div dir="${v.dir}" lang="${v.lang}" style="display:flex;` +
    `flex-direction:column;justify-content:space-between;width:${w}px;` +
    `height:${h}px;background:${t.paper};color:${t.ink};` +
    `padding:${pxOfMm(20)}px;` +
    `align-items:stretch">` +
    `<div style="display:flex">${mark(id, v, 54)}</div>` +
    `<div style="display:flex;flex-direction:column;width:100%;` +
    `border-top:2px solid ${t.accent};padding-top:8px;font-size:9px;` +
    `line-height:1.6;align-items:stretch">` +
    `<div>${esc(bits)}</div><div>${esc(legal)}</div></div></div>`;
}

export async function cardPdf(id: Identity, v: View,
  i: number, qr?: CardQr): Promise<Uint8Array> {
  const t = tokensOf(id);
  return htmlToPdf(cardHtml(id, v, i, qr), fontsFor(t.body, t.heading),
    CARD_MM[0], CARD_MM[1]);
}

export async function cardPng(id: Identity, v: View, i: number,
  scale = 3): Promise<Buffer> {
  const t = tokensOf(id), [w, h] = CARD_MM.map(pxOfMm) as [number, number];
  return htmlToPng(cardHtml(id, v, i), fontsFor(t.body, t.heading),
    Math.round(w * scale), Math.round(h * scale), scale);
}

export async function letterheadPdf(id: Identity,
  v: View): Promise<Uint8Array> {
  const t = tokensOf(id);
  return htmlToPdf(letterheadHtml(id, v), fontsFor(t.body, t.heading),
    A4_MM[0], A4_MM[1]);
}
