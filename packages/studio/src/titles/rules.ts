// The owner's motion-graphics rules (LEDGER 5ax) as code. Each rule
// here has a test in tests/titles-rules.test.ts that fails when broken.
import { hasArabic } from '../../kit/words';

/** A cinematic film's rate; all other movement runs at 30 to 60. */
export const FPS = 24;
export const SOCIAL_FPS = { min: 30, max: 60 } as const;
/** Films go out in 1080p or 720p, nothing larger (LEDGER 5ay). */
export const SIZES = { '1080p': 1, '720p': 2 / 3 } as const;
export type Size = keyof typeof SIZES;
export function sizeOf(shape: Shape, size: Size): [number, number] {
  const even = (v: number) => Math.round((v * SIZES[size]) / 2) * 2;
  return [even(SHAPES[shape][0]), even(SHAPES[shape][1])];
}
/** Delivery sizes; 1920 on the long side, no 4K (LEDGER 4vz). */
export const SHAPES = {
  '9:16': [1080, 1920], '4:5': [1080, 1350], '1:1': [1080, 1080],
  '16:9': [1920, 1080], '21:9': [1920, 822],
} as const;
export type Shape = keyof typeof SHAPES;

/** Margins as fractions of the frame: top, bottom, sides. 9:16 keeps
 * the platform's own top and bottom bands clear; the others are a
 * title-safe margin chosen here (not a maker's figure). */
const MARGINS: Record<Shape, [number, number, number]> = {
  '9:16': [0.14, 0.35, 0.06], '4:5': [0.08, 0.1, 0.08],
  '1:1': [0.08, 0.1, 0.08], '16:9': [0.08, 0.1, 0.08],
  '21:9': [0.08, 0.1, 0.08],
};

export interface Box { x: number; y: number; w: number; h: number }

export function safeRect(shape: Shape): Box {
  const [W, H] = SHAPES[shape];
  const [top, bottom, side] = MARGINS[shape];
  return { x: W * side, y: H * top, w: W * (1 - 2 * side),
    h: H * (1 - top - bottom) };
}

/** A title is never still: 1.00 to 1.05 over the whole piece. */
export const DRIFT_TO = 1.05;
export function driftScale(frame: number, frames: number): number {
  return 1 + (DRIFT_TO - 1) * Math.min(1, frame / Math.max(1, frames - 1));
}

/** A card lands on its hit, having taken this many frames (3 to 5). */
export const ARRIVAL_FRAMES = 4;
/** Where an arrival starts: it grows to size, so never leaves safe. */
export const ARRIVAL_FROM = 0.86;

/** 0 before the arrival starts, 1 from the hit frame on. */
export function arrival(frame: number, hitFrame: number): number {
  const p = (frame - (hitFrame - ARRIVAL_FRAMES)) / ARRIVAL_FRAMES;
  return p <= 0 ? 0 : p >= 1 ? 1 : 1 - (1 - p) ** 2;
}

/** The frames that move fast and so are drawn with the blur. */
export function isFast(frame: number, hits: readonly number[]): boolean {
  return hits.some((h) => frame > h - ARRIVAL_FRAMES && frame <= h);
}

/** Shutter as a share of a frame: 180 degrees. */
export const SHUTTER = 0.5;

export const WHITE_MAX = 0xed;
export const WHITE = '#EDEDED';

const hex = (v: number): string => Math.round(v).toString(16)
  .padStart(2, '0').toUpperCase();
export const rgbOf = (c: string): [number, number, number] => [
  parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16),
  parseInt(c.slice(5, 7), 16)];

/** A colour with no channel brighter than the white ceiling. */
export function clampColour(c: string): string {
  return `#${rgbOf(c).map((v) => hex(Math.min(v, WHITE_MAX))).join('')}`;
}

/** The film's white: #EDEDED leaning a little to the brand colour. */
export function filmWhite(tint: string, share = 0.06): string {
  const t = rgbOf(tint);
  return clampColour(`#${t.map((v) =>
    hex(WHITE_MAX * (1 - share) + v * share)).join('')}`);
}

export const TRACKING = { min: 150, max: 300, default: 200 } as const;

/** Letter spacing in thousandths of an em: +150 to +300 for Latin,
 * none for Arabic, whose letters join. */
export function trackingFor(text: string, asked?: number): number {
  if (hasArabic(text)) return 0;
  const v = asked ?? TRACKING.default;
  if (v < TRACKING.min || v > TRACKING.max) {
    throw new Error(`letter spacing ${v} is outside +${TRACKING.min} to `
      + `+${TRACKING.max}`);
  }
  return v;
}
