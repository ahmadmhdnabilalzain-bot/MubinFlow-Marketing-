// The design document of one post or carousel: data only, written by
// the design agent for one order and drawn by our own renderer. It
// places words and pictures; it never holds a word of its own.
// Units are pixels on a canvas 1080 wide. x is measured from the edge
// where reading starts, so an Arabic frame mirrors itself.

export const GROUNDS = ["dark", "panel", "light", "accent"] as const;
export const TONES = ["auto", "muted", "accent", "light", "dark"] as const;
export const SLOTS = ["kicker", "headline", "support", "figure"] as const;
export const SCRIMS = ["top", "bottom", "start", "full",
  "both", "foot"] as const;
export const FACES = ["sans", "plex"] as const;
export const WEIGHTS = [400, 500, 600, 700, 800] as const;

export type Ground = (typeof GROUNDS)[number];
export type Tone = (typeof TONES)[number];
export type Slot = (typeof SLOTS)[number];
export type Face = (typeof FACES)[number];

/** The least and most each slot may be set at, in canvas pixels. */
export const SIZES: Record<Slot, { min: number; max: number }> = {
  headline: { min: 64, max: 230 }, support: { min: 32, max: 52 },
  kicker: { min: 28, max: 40 }, figure: { min: 28, max: 320 } };
/** Words and marks stay this far inside the canvas. */
export const MARGIN = 72;
/** A cover headline is at least this large: it must read at thumb size. */
export const COVER_MIN = 92;
/** The headline is at least this many times the supporting line. */
export const HIERARCHY = 1.9;

export interface Box { x: number; y: number; w: number; h: number }

export interface PictureDoc {
  /** `photo` is the piece's picture; `screen:<id>` a filed screen. */
  source: string;
  box: Box;
  /** The part of the source shown, as fractions [x, y, w, h]. */
  crop?: [number, number, number, number];
  radius?: number;
  /** Set by code on a picture that holds words: never turned over. */
  asIs?: boolean;
  /** Set by code for the Arabic frame of a two language set. */
  ar?: Pick<PictureDoc, "crop" | "box" | "radius">;
  scrim?: (typeof SCRIMS)[number];
  shadow?: boolean;
  /** Set by code on a photograph whose monitor shows made-up data. */
  example?: { en: string; ar?: string };
}

export interface Line { slot: Slot; size: number; weight?: number;
  tone?: Tone; gap?: number }

export interface FrameDoc {
  ground: Ground;
  picture?: PictureDoc;
  text: { box: Box; valign?: "top" | "middle" | "bottom";
    align?: "start" | "center"; stack: Line[];
    /** The last words of the headline set in the accent colour. */
    accentWords?: number };
  /** The wordmark: its height and the corner it sits in. */
  mark: { corner: "top-start" | "top-end" | "bottom-start"
    | "bottom-end"; size: number };
  /** A short bar in the accent colour. */
  rule?: Box;
}

/** One element carried across a carousel's frames. */
export const THREADS = ["walk"] as const;
export interface DesignDoc { v: 1; face?: Face; frames: FrameDoc[];
  thread?: (typeof THREADS)[number] }

/** A filed product screen the designer may place. */
export interface Screen { id: string; file: string; fileAr?: string;
  shows: string; label?: { en: string; ar: string } }

/** The brand a document is drawn in. */
export interface DocBrand {
  name: string;
  colours: { ground: string; ink: string; accent: string };
  face?: Face;
  /** The wordmark as SVG for a dark ground and for a light one. */
  wordmark?: { onDark: string; onLight: string };
  /** The product named after the wordmark, e.g. `Marketing`. */
  product?: string;
}
