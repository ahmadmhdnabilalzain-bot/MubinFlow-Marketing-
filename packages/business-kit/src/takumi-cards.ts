// Business card face and letterhead as HTML and CSS, set by Takumi.
// Same gated view, same palette tokens as the outline pieces; the
// card is also rendered to PNG for a screen proof.
import type { Identity } from "@payroll/marketing-brand-kit";
import { contrast } from "@payroll/marketing-brand-kit";
import { onGround, tokensOf } from "./design";
import type { View } from "./gate";
import { label } from "./labels";
import { dataUri, devicePng } from "./look";
import { lockupItems } from "./page";
import { fontsFor, htmlToPdf, htmlToPng, pxOfMm, svgOf } from "./takumi";

const esc = (s: string): string => s.replace(/&/g, "&amp;")
  .replace(/</g, "&lt;");
const dirOf = (s: string): string =>
  /[؀-ۿ]/.test(s) ? "rtl" : "ltr";

export const CARD_MM: [number, number] = [85, 55];
export const A4_MM: [number, number] = [210, 297];

function mark(id: Identity, v: View, hPx: number,
  reversed?: string): string {
  const k = lockupItems(id, v.lang, 0, 0, hPx, reversed);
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

export type Face = "front" | "back";

/** The front is the main colour with the brand device and the reversed
 *  lockup; the back is paper with a quiet crop of the device. */
export function cardHtml(id: Identity, v: View, i: number, qr?: CardQr,
  face: Face = qr ? "back" : "front"): string {
  const t = tokensOf(id), p = v.people[i]!, dark = face === "front";
  const side = v.dir === "rtl" ? "right" : "left";
  const [w, h] = CARD_MM.map(pxOfMm) as [number, number];
  const light = onGround(t, t.primary), fg = dark ? light : t.ink;
  const rows = [p.phone ?? v.phones[0]!, p.email ?? v.email, v.web ?? ""]
    .filter(Boolean).map((r) => `<div dir="${dirOf(r)}" ` +
      `style="font-size:9px;line-height:1.5;text-align:${side};` +
      `color:${fg}">${esc(r)}</div>`).join("");
  const ground = dark ? t.primary : t.paper;
  const dev = dataUri("image/png", devicePng(id, dark ? "orbit" : "crop",
    Math.round(w * 3), Math.round(h * 3), ground, dark ? 0.22 : 0.1));
  const nameC = dark ? light : t.primary;
  const titleC = dark && contrast(t.accent, t.primary) >= 3 ? t.accent : fg;
  const band = dark ? `${t.accent}` : `${t.primary}`;
  return `<div dir="${v.dir}" lang="${v.lang}" style="display:flex;` +
    `flex-direction:column;width:${w}px;height:${h}px;` +
    `background-color:${ground};background-image:url(${dev});` +
    `background-size:${Math.round(w)}px ${Math.round(h)}px;color:${fg};` +
    `padding:${pxOfMm(7)}px ${pxOfMm(7)}px ${pxOfMm(3.5)}px;` +
    `align-items:stretch;border-bottom:` +
    `${dark ? 5 : 8}px solid ${band}">` +
    `<div style="display:flex">${mark(id, v, 34, dark ? light : undefined)}` +
    `</div><div style="font-size:15px;color:${nameC};margin-top:14px">` +
    `${esc(p.name)}</div><div style="font-size:10px;color:${titleC};` +
    `margin-bottom:8px">${esc(p.title)}</div>` +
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
    `align-items:stretch"><div style="display:flex;position:absolute;` +
    `top:0;left:0;width:${w}px;height:${pxOfMm(7)}px;` +
    `background-color:${t.primary};border-bottom:4px solid ${t.accent};` +
    `background-image:url(${dataUri("image/png", devicePng(id, "orbit",
      Math.round(w), Math.round(pxOfMm(7)), t.primary, 0.2))})"></div>` +
    `<div style="display:flex;margin-top:${pxOfMm(6)}px">` +
    `${mark(id, v, 54)}</div>` +
    `<div style="display:flex;flex-direction:column;width:100%;` +
    `border-top:2px solid ${t.accent};padding-top:8px;font-size:9px;` +
    `line-height:1.6;align-items:stretch">` +
    `<div>${esc(bits)}</div><div>${esc(legal)}</div></div></div>`;
}

export async function cardPdf(id: Identity, v: View,
  i: number, qr?: CardQr, face?: Face): Promise<Uint8Array> {
  const t = tokensOf(id);
  return htmlToPdf(cardHtml(id, v, i, qr, face), fontsFor(t.body, t.heading),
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
