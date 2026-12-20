// Colour and CSS for the card page. Every colour comes from the signed
// identity: light and dark sets are derived from its palette and each
// text pair is pushed to at least 4.5:1 (cardPairs lists them, and the
// page check reads them back out of the written file).
import { contrast, webFace } from "@payroll/marketing-brand-kit";
import { BASE } from "./card-css";
import type { Tokens } from "./design";

const rgb = (h: string) => [1, 3, 5].map((i) =>
  parseInt(h.slice(i, i + 2), 16));
const hex = (c: number[]) => "#" + c.map((v) => Math.round(v)
  .toString(16).padStart(2, "0")).join("").toUpperCase();
/** t = 0 gives a, t = 1 gives b. */
export const mix = (a: string, b: string, t: number): string => {
  const x = rgb(a), y = rgb(b);
  return hex(x.map((v, i) => v + (y[i]! - v) * t));
};
/** Move fg toward `to` until it reads at `min` on bg. */
export function ensure(fg: string, bg: string, min: number,
  to: string): string {
  for (let k = 0; k <= 20; k++) {
    const c = mix(fg, to, k / 20);
    if (contrast(c, bg) >= min) return c;
  }
  return to;
}
/** The deep near-black the bans ask for in place of #000000 (ban 93). */
export const NEAR_BLACK = "#0A0A0C";
/** White or near-black, whichever reads better on bg. */
export const onColour = (bg: string, dark = "#10151C"): string =>
  contrast("#FFFFFF", bg) >= contrast(dark, bg) ? "#FFFFFF" : dark;

export type Pal = Record<"bg" | "sf" | "tx" | "mu" | "br" | "bt" | "bx" |
  "ln" | "ch" | "c1" | "c2" | "ac", string>;

function lightPal(t: Tokens): Pal {
  const bg = t.paper, sf = mix(t.paper, "#FFFFFF", 0.7);
  const tx = ensure(t.ink, sf, 7, NEAR_BLACK);
  const mu = ensure(mix(tx, bg, 0.4), bg, 4.5, tx);
  const br = ensure(t.primary, sf, 4.5, tx);
  const ch = mix(br, sf, 0.88);
  const bt = ensure(t.primary, bg, 4.5, tx);
  return { bg, sf, tx, mu: ensure(mu, sf, 4.5, tx), br: ensure(br, ch,
    4.5, tx), bt, bx: onColour(bt), ln: mix(tx, bg, 0.88), ch,
  c1: t.primary, c2: mix(t.primary, t.ink, 0.45), ac: t.accent };
}

/** Dark set: a fill that stands off the page at 3:1 and holds text. */
function buttonFill(primary: string, bg: string): string {
  for (let k = 0; k <= 20; k++) {
    const c = mix(primary, "#FFFFFF", k / 20);
    if (contrast(c, bg) >= 3 && contrast(onColour(c), c) >= 4.5) return c;
  }
  return "#FFFFFF";
}

function darkPal(t: Tokens): Pal {
  const bg = mix(t.ink, "#000000", 0.4), sf = mix(bg, "#FFFFFF", 0.07);
  const tx = ensure(t.paper, sf, 7, "#FFFFFF");
  const mu = ensure(mix(tx, bg, 0.35), sf, 4.5, "#FFFFFF");
  const br = ensure(t.primary, sf, 4.5, "#FFFFFF");
  const ch = mix(br, sf, 0.82);
  const bt = buttonFill(t.primary, bg);
  return { bg, sf, tx, mu, br: ensure(br, ch, 4.5, "#FFFFFF"), bt,
    bx: onColour(bt), ln: mix(tx, bg, 0.85), ch,
    c1: mix(t.primary, bg, 0.25), c2: mix(t.primary, "#000000", 0.55),
    ac: t.accent };
}

export const cardPals = (t: Tokens) => ({ light: lightPal(t),
  dark: darkPal(t) });

/** Text pairs [fg, bg, name] each at 4.5:1 or better. */
export const PAIRS: [keyof Pal, keyof Pal][] = [["tx", "bg"], ["tx", "sf"],
  ["mu", "bg"], ["mu", "sf"], ["br", "sf"], ["br", "ch"], ["bx", "bt"]];

const vars = (p: Pal) => (Object.keys(p) as (keyof Pal)[])
  .map((k) => `--${k}:${p[k]}`).join(";");

/** The kit's own families as data: variable faces (weights 100 to
 * 900) cut to one script each, so the page needs no system font and
 * fetches nothing. Arabic pages add the Latin face for numbers, links
 * and mail. */
export const FAMILY = { latin: "Kit Latin", arabic: "Kit Arabic" };

function faces(rtl: boolean): string {
  return (rtl ? ["arabic", "latin"] as const : ["latin"] as const).map(
    (s) => {
      const f = webFace(s);
      return `@font-face{font-family:"${FAMILY[s]}";font-weight:100 900;` +
        `font-display:block;src:url(data:font/woff2;base64,` +
        `${f.bytes.toString("base64")}) format("woff2");` +
        `unicode-range:${f.unicodeRange}}`;
    }).join("");
}

/** The family list: Arabic page puts Arabic first, then the Latin. */
export const familyOf = (rtl: boolean): string =>
  (rtl ? `"${FAMILY.arabic}",` : "") + `"${FAMILY.latin}",sans-serif`;

/** The whole sheet: faces, light set, dark set, then the rules. */
export const cardCss = (t: Tokens, rtl: boolean): string => {
  const p = cardPals(t);
  return `${faces(rtl)}:root{${vars(p.light)};color-scheme:light dark}` +
    `@media (prefers-color-scheme:dark){:root{${vars(p.dark)}}}` +
    `body{font-family:${familyOf(rtl)}}${BASE}`;
};
