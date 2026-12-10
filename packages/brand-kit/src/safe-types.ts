// Contrast and safe-zone check: the shapes it takes and gives.
// A delivered picture (or one video frame) comes in as RGBA pixels;
// the places of its text and logo come in as boxes, because the
// check does not read text out of pixels.
import type { Image } from "./raster";

export type Box = { x: number; y: number; w: number; h: number };

export type Element = {
  id: string;
  kind: "text" | "logo";
  box: Box;
  /** Text colour, six-digit hex. Needed for text, not for a logo. */
  colour?: string;
  /** Text height in pixels at the delivered size; 24 px or more,
   * or 19 px bold, counts as large text (3:1 instead of 4.5:1). */
  sizePx?: number;
  bold?: boolean;
};

export type Rect = { x0: number; y0: number; x1: number; y1: number };

export type Finding = {
  element: string;
  rule: "contrast" | "safe-zone" | "input";
  message: string;
};

export type FrameResult = {
  frame: string;
  ok: boolean;
  findings: Finding[];
  /** Per text element: the figures behind the verdict. */
  contrast: { element: string; worst: number; need: number }[];
  zone: Rect | null;
};

export type PieceInput = {
  frame: string;
  image: Image;
  elements: Element[];
};
