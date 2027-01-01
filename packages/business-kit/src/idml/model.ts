// What the editable card says, before it is written as IDML. Sizes in
// millimetres from the page's top left, except outlines, which are the
// print card's own paths (points); the writer converts the rest.
import type { Cmd } from "@payroll/marketing-brand-kit";

export type Cmyk = [number, number, number, number];
export type Swatch = { name: string; cmyk: Cmyk };

export type Font = { family: string; style: string; ps: string };

export type ParaStyle = { name: string; font: Font; size: number;
  leading: number; colour: string; align: "left" | "right" | "centre";
  rtl: boolean };

export type Frame =
  | { kind: "text"; x: number; y: number; w: number; h: number;
      style: string; text: string; label: string }
  | { kind: "shape"; paths: Cmd[]; fill: string; label: string };

export type PageSpec = { w: number; h: number; frames: Frame[];
  /** Fold lines, mm from the left edge of the page. */
  folds?: number[]; name: string };

export type Template = {
  title: string; rtl: boolean;
  trim: [number, number]; bleed: number; safe: number;
  facing: boolean; swatches: Swatch[]; styles: ParaStyle[];
  pages: PageSpec[];
};
