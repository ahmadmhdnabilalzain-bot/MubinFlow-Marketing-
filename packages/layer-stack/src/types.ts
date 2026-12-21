// The stack's vocabulary: layers listed bottom to top, each with a
// source, a blend mode, sizing, an optional mask and effect passes.

export const BLEND_MODES = [
  "normal", "multiply", "screen", "overlay", "darken", "lighten",
  "color-dodge", "color-burn", "hard-light", "soft-light",
  "difference", "exclusion", "add",
] as const;
export type BlendMode = (typeof BLEND_MODES)[number];

export type Fit = "cover" | "contain" | "fill" | "none";

/** How a source sits on the canvas. Offset is a fraction of the canvas
 * (0.1 moves it a tenth of the width right, a tenth of the height
 * down); scale multiplies the fitted size; rotation is in degrees. */
export type Sizing = {
  fit?: Fit;
  scale?: number;
  offset?: readonly [number, number];
  rotation?: number;
};

/** A loaded picture: a decoded image, bitmap or canvas. */
export type Bitmap =
  HTMLImageElement | ImageBitmap | HTMLCanvasElement | OffscreenCanvas;

export type SourceSpec =
  | { kind: "image"; image: Bitmap }
  | { kind: "video"; video: HTMLVideoElement }
  /** A canvas another renderer draws (a three.js or SDF scene). `paint`
   * draws its next frame at the given second, just before the stack
   * reads it; the canvas must keep its pixels (preserveDrawingBuffer). */
  | { kind: "canvas"; canvas: HTMLCanvasElement;
    paint?: (timeS: number) => void }
  | { kind: "solid"; colour: string }
  | { kind: "text"; text: string; size?: number; weight?: number;
    family?: string; colour?: string; dir?: "ltr" | "rtl" };

export type MaskSpec = {
  source: SourceSpec;
  /** alpha reads the mask's opacity; luma its brightness. */
  mode?: "alpha" | "luma";
  invert?: boolean;
  sizing?: Sizing;
};

export type ParamValue = number | string | readonly number[];

/** One use of a registered effect on a layer. */
export type EffectUse = {
  id: string;
  params?: Record<string, ParamValue>;
};

export type LayerSpec = {
  id: string;
  source: SourceSpec;
  blend?: BlendMode;
  opacity?: number;
  sizing?: Sizing;
  mask?: MaskSpec;
  effects?: readonly EffectUse[];
  visible?: boolean;
};

/** Layers run bottom (first) to top (last). */
export type StackSpec = {
  width: number;
  height: number;
  layers: readonly LayerSpec[];
  /** A hex colour or "transparent"; the default is black. */
  background?: string;
};
