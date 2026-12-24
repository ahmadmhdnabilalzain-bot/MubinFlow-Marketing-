// What every template shares: CMYK swatches, paragraph styles, fonts
// by name, and the helpers that mirror a layout for right-to-left.
import { LABELS, type LabelId } from "../labels";
import type { Lang } from "../types";
import type { Frame, ParaStyle, Swatch, Template } from "./model";

export const BLEED = 3, SAFE = 5;

/** Starting colours only: the client's signed palette replaces them. */
export const SWATCHES: Swatch[] = [
  { name: "Primary", cmyk: [100, 60, 0, 40] },
  { name: "Accent", cmyk: [0, 35, 100, 5] },
  { name: "Ink", cmyk: [60, 50, 40, 100] },
  { name: "Light", cmyk: [4, 4, 8, 0] },
];

/** Styles in the client's own font family for the language (4tj): there
 * is no house font to fall back on. */
export function stylesFor(lang: Lang, family: string): ParaStyle[] {
  if (!family.trim()) throw new Error("the client's font family is needed");
  const f = { family, reg: "Regular", bold: "Bold" };
  const font = (s: string) => ({ family: f.family, style: s,
    ps: `${f.family.replace(/ /g, "")}-${s}` });
  const al = lang === "ar" ? "right" : "left";
  const mk = (name: string, bold: boolean, size: number, lead: number,
    colour: string, space = 0): ParaStyle => ({ name,
    font: font(bold ? f.bold : f.reg), size, leading: lead, colour,
    align: al, spaceAfter: space });
  return [mk("Display", true, 28, 32, "Primary", 6),
    mk("Heading", true, 16, 20, "Primary", 4),
    mk("Subhead", true, 10, 13, "Ink", 2),
    mk("Body", false, 9, 13, "Ink", 4),
    mk("Small", false, lang === "ar" ? 7.5 : 7, 10, "Ink"),
    mk("Contact", false, 8, 12, "Ink")];
}

export const lab = (id: LabelId, lang: Lang): string => LABELS[id][lang];

/** A frame placed in left-to-right terms, mirrored on a page of width
 * `pw` when the edition reads right to left. */
export type Maker = { rect: (x: number, y: number, w: number, h: number,
  fill: string, label: string) => Frame;
  text: (x: number, y: number, w: number, h: number, style: string,
    text: string, label: string) => Frame };

export function maker(rtl: boolean, pw: number): Maker {
  const mx = (x: number, w: number) => rtl ? pw - x - w : x;
  return {
    rect: (x, y, w, h, fill, label) => ({ kind: "rect", x: mx(x, w), y, w,
      h, fill, label }),
    text: (x, y, w, h, style, text, label) => ({ kind: "text",
      x: mx(x, w), y, w, h, style, text, label }),
  };
}

export type Base = Pick<Template, "id" | "title" | "lang" | "rtl" |
  "trim" | "bleed" | "safe" | "facing" | "swatches" | "styles" | "note">;

export function base(id: string, title: string, lang: Lang,
  trim: [number, number], facing: boolean, note: string): Base {
  return { id: `${id}-${lang}`, title: `${title} (${lang})`, lang,
    rtl: lang === "ar", trim, bleed: BLEED, safe: SAFE, facing,
    swatches: SWATCHES, styles: [], note };
}

/** A placeholder in square brackets: never a real fact. */
export const ph = (what: string): string => `[${what}]`;
