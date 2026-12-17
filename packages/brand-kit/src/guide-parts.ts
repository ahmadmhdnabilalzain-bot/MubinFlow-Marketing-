// Shared pieces of the guide pages: a page frame, an inline lockup.
import { contrast } from "./colour";
import { mixHex } from "./device";
import { hexOf } from "./svg";
import type { Lockup } from "./lockups";
import { groundHex, lockupSvg } from "./svg";
import type { Identity, Variant } from "./types";

export type Ctx = { id: Identity; lockups: Lockup[]; total: number;
  images: string[]; face: { head: string }; lang: "en" | "ar" };

/** The brand's name in the guide's language. */
export function nameOf(c: Ctx): string {
  const a = c.id.wordmark.arabic;
  return c.lang === "ar" && a ? ("text" in a ? a.text : a.label) : c.id.name;
}

export const esc = (s: string): string => s.replace(/&/g, "&amp;")
  .replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const lockupOf = (c: Ctx, name: string): Lockup => {
  const want = c.lang === "ar" && name === "horizontal" &&
    c.lockups.some((l) => l.name === "arabic") ? "arabic" : name;
  return c.lockups.find((l) => l.name === want) ?? c.lockups[0]!;
};

/** The lockup inline, `h` cqw tall (one cqw is a percent of the page). */
export function lk(c: Ctx, l: Lockup, v: Variant, h: number,
  extra = ""): string {
  const svg = lockupSvg(c.id, l, v).replace(/<\?xml[^>]*>\n?/, "")
    .replace(/ width="[^"]*" height="[^"]*"/, "");
  return svg.replace("<svg ", `<svg style="height:${h}cqw;width:auto;` +
    `${extra}" `);
}

export const groundOf = (c: Ctx, v: Variant) => groundHex(c.id, v);

export function page(c: Ctx, n: number, section: string, cls: string,
  body: string): string {
  const num = String(n).padStart(2, "0");
  return `<section class="page ${cls}" id="p${n}" ` +
    `aria-label="${esc(section)}"` +
    `><div class="run"><span>${esc(nameOf(c))}</span>` +
    `<span>${esc(section)}</span></div>${body}` +
    `<div class="foot"><span>Brand guidelines</span>` +
    `<span dir="ltr">${num} / ` +
    `${String(c.total).padStart(2, "0")}</span></div>` +
    `</section>`;
}

/** Position helper: absolute box in cqw. */
export const at = (x: number, y: number, w?: number, h?: number,
  extra = ""): string => `style="inset-inline-start:${x}cqw;top:${y}cqw;` +
  `${w === undefined ? "" : `width:${w}cqw;`}` +
  `${h === undefined ? "" : `height:${h}cqw;`}${extra}"`;

/** A solid light panel for tiles: the paper lifted toward white. */
export const panel = (c: Ctx): string =>
  mixHex(hexOf(c.id, c.id.paper), "#FFFFFF", 0.6);

/** The caption colour that reads best on a tile: paper or ink, and it
 * must reach 4.5:1 there (a test holds every caption to it). */
export function capColour(c: Ctx, bg: string): string {
  const paper = hexOf(c.id, c.id.paper), ink = hexOf(c.id, c.id.ink);
  return contrast(paper, bg) >= contrast(ink, bg) ? paper : ink;
}

/** A tile with its caption, the same place on every tile. */
export function captioned(c: Ctx, pos: string, bg: string, art: string,
  cap: string): string {
  return `<div class="tile" ${pos.replace('style="', `style="background:` +
    `${bg};`)}>${art}<span class="cap" style="color:` +
    `${capColour(c, bg)}">${cap}</span></div>`;
}
