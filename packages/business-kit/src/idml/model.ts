// What a template says, before it is written as IDML. All sizes in
// millimetres from the page's top left; the writer converts to points.
import type { Lang } from "../types";

export type Cmyk = [number, number, number, number];
export type Swatch = { name: string; cmyk: Cmyk };

export type Font = { family: string; style: string; ps: string };

export type ParaStyle = { name: string; font: Font; size: number;
  leading: number; colour: string; align: "left" | "right" | "centre";
  spaceAfter?: number };

export type Frame =
  | { kind: "rect"; x: number; y: number; w: number; h: number;
      fill: string; label: string }
  | { kind: "text"; x: number; y: number; w: number; h: number;
      style: string; text: string; label: string };

export type PageSpec = { w: number; h: number; frames: Frame[];
  /** Fold lines, mm from the left edge of the page. */
  folds?: number[]; name: string };

export type Template = {
  id: string; title: string; lang: Lang; rtl: boolean;
  trim: [number, number]; bleed: number; safe: number;
  facing: boolean; swatches: Swatch[]; styles: ParaStyle[];
  pages: PageSpec[];
  /** Arabic text carried, for the attested-usage check (4cx). */
  note: string;
};
