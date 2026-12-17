// Shared pieces of the guide pages: a page frame, an inline lockup.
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
