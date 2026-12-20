// Shared pieces of the premium blocks: context, escaping, type, the
// bulletproof button and the table wrapper. Every colour that must
// change in dark mode carries a `dm-*` class that render.ts restyles.
import { legibleOn, mix, type Tokens } from "./tokens";

export type Ctx = {
  t: Tokens; rtl: boolean; start: "start" | "end"; end: "start" | "end";
  body: string; display: string; accentText: string; line: string;
};

export function ctxOf(t: Tokens, rtl: boolean): Ctx {
  return {
    t, rtl, start: "start", end: "end",
    body: rtl ? t.arabicStack : t.latinStack,
    display: rtl ? t.arabicStack : t.displayStack,
    accentText: legibleOn(t.accent, t.canvas, 4.5),
    line: mix(t.paper, t.ink, 0.14),
  };
}

export const esc = (s: string): string => s.replace(/&/g, "&amp;")
  .replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const TABLE = 'role="presentation" cellpadding="0" cellspacing="0" ' +
  'border="0"';
/** A full-width presentation table (the one layout tool mail apps
 * agree on). */
export const table = (inner: string, attrs = "", style = ""): string =>
  `<table ${TABLE} width="100%"${attrs ? " " + attrs : ""} ` +
  `style="width:100%${style ? ";" + style : ""}">${inner}</table>`;

export const cell = (inner: string, style = "", attrs = ""): string =>
  `<td${attrs ? " " + attrs : ""} style="${style}">${inner}</td>`;

/** Line height and size scale up for Arabic, which needs the room. */
export function type(c: Ctx, px: number, lh: number): string {
  const [s, l] = c.rtl ? [px + 1, lh + 0.25] : [px, lh];
  return `font-size:${s}px;line-height:${l};`;
}

/** The eyebrow line: small, spaced capitals in Latin, plain in Arabic
 * (letter-spacing breaks the joined letters). */
export function eyebrow(c: Ctx, text: string, colour: string,
  cls: string): string {
  const look = c.rtl ? "font-weight:bold;"
    : "letter-spacing:2px;text-transform:uppercase;font-weight:bold;";
  return `<div class="${cls}" style="font-family:${c.body};` +
    `${type(c, 12, 1.4)}${look}color:${colour};margin:0 0 14px">` +
    `${esc(text)}</div>`;
}

/** A button as a table cell, so Outlook keeps its padding and colour.
 * The tap target is at least 46 px high. */
export function button(c: Ctx, text: string, url: string, bg: string,
  fg: string): string {
  const a = `display:inline-block;padding:16px 32px;font-family:${c.body};` +
    `font-size:16px;line-height:16px;font-weight:bold;color:${fg};` +
    `background-color:${bg};text-decoration:none;border-radius:8px;`;
  return `<table ${TABLE}><tr><td class="dm-btn" bgcolor="${bg}" ` +
    `style="background-color:${bg};border-radius:8px">` +
    `<a class="dm-btn" href="${esc(url)}" style="${a}">${esc(text)}</a>` +
    `</td></tr></table>`;
}

/** `h` is the picture's height at width `w`, so the space is held
 * before it loads; omit it only when the ratio is unknown. */
export const image = (src: string, alt: string, w: number, h?: number,
  extra = ""): string =>
  `<img src="${esc(src)}" alt="${esc(alt)}" width="${w}" ` +
  `${h ? `height="${h}" ` : ""}` +
  `style="display:block;width:100%;max-width:${w}px;height:auto;` +
  `border:0${extra}">`;
