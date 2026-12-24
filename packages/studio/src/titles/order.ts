// What a title order says, checked at the door.
import { z } from 'zod';
import { ARRIVAL_FRAMES, FPS, SHAPES, TRACKING, type Shape }
  from './rules';
import { LETTER_STYLES, type StyleName } from './letters';

export const PIECES = ['studio-mark', 'card', 'overlay', 'hero',
  'closing'] as const;
export type Piece = (typeof PIECES)[number];

export const LENGTHS: Record<Piece, number> = { 'studio-mark': 3,
  card: 2.5, overlay: 3, hero: 3.5, closing: 3 };

const colour = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'a #RRGGBB colour');
const keys = <T extends object>(o: T) =>
  Object.keys(o) as [keyof T & string, ...(keyof T & string)[]];

export const orderSchema = z.strictObject({
  piece: z.enum(PIECES),
  /** The large words. */
  words: z.string().trim().min(1).max(32),
  /** The small words, made by code. */
  sub: z.string().trim().min(1).max(60).optional(),
  brand: z.strictObject({ primary: colour, accent: colour }),
  style: z.enum(keys(LETTER_STYLES)),
  shape: z.enum(keys(SHAPES)),
  seconds: z.number().min(1).max(8).optional(),
  /** Seconds at which the music hits: words, then small words. */
  hits: z.array(z.number().min(0)).max(2).optional(),
  tracking: z.number().min(TRACKING.min).max(TRACKING.max).optional(),
});

export interface TitleOrder {
  piece: Piece; words: string; sub?: string;
  brand: { primary: string; accent: string };
  style: StyleName; shape: Shape; seconds?: number; hits?: number[];
  tracking?: number;
}

export interface Plan extends TitleOrder {
  seconds: number; frames: number;
  /** Frame on which the words, then the small words, land. */
  hitFrames: [number, number];
}

export function planOf(input: unknown): Plan {
  const o = orderSchema.parse(input) as TitleOrder;
  const seconds = o.seconds ?? LENGTHS[o.piece];
  const frames = Math.round(seconds * FPS);
  const first = Math.max(ARRIVAL_FRAMES,
    Math.round((o.hits?.[0] ?? 0.5) * FPS));
  const second = o.hits?.[1] === undefined ? first + FPS / 2
    : Math.max(ARRIVAL_FRAMES, Math.round(o.hits[1] * FPS));
  for (const [h, asked] of [[first, o.hits?.[0]], [second, o.hits?.[1]]]) {
    if (h! >= frames && (asked !== undefined || o.sub)) {
      throw new Error(`a hit at frame ${h} is outside the ${frames} frames`);
    }
  }
  return { ...o, seconds, frames, hitFrames: [first, second] };
}
