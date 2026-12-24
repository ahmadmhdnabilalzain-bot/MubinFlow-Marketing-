// What a title order says, checked at the door.
import { z } from 'zod';
import { ARRIVAL_FRAMES, FPS, SHAPES, SIZES, SOCIAL_FPS, TRACKING,
  type Shape, type Size }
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
  size: z.enum(keys(SIZES)).optional(),
  /** 24 (a cinematic film, the default) or 30 to 60. */
  fps: z.union([z.literal(FPS), z.number().int().min(SOCIAL_FPS.min)
    .max(SOCIAL_FPS.max)]).optional(),
  /** Seconds at which the music hits: words, then small words. */
  hits: z.array(z.number().min(0)).max(2).optional(),
  tracking: z.number().min(TRACKING.min).max(TRACKING.max).optional(),
});

export interface TitleOrder {
  piece: Piece; words: string; sub?: string;
  brand: { primary: string; accent: string };
  style: StyleName; shape: Shape; seconds?: number; hits?: number[];
  tracking?: number; size?: Size; fps?: number;
}

export interface Plan extends TitleOrder {
  seconds: number; frames: number; fps: number; size: Size;
  /** Frame on which the words, then the small words, land. */
  hitFrames: [number, number];
}

/** Words are read in 1.5 s plus 0.3 s a word. */
const readSeconds = (text: string): number =>
  1.5 + 0.3 * text.trim().split(/\s+/).length;

/** The shortest length that gives each line its time on screen: all
 * the words from the first arrival, the small words from their own. */
function shortest(o: TitleOrder, hits: [number, number], fps: number) {
  const from = (hit: number) => (hit - ARRIVAL_FRAMES) / fps;
  const all = from(hits[0]) + readSeconds(`${o.words} ${o.sub ?? ''}`);
  return o.sub ? Math.max(all, from(hits[1]) + readSeconds(o.sub)) : all;
}

/** Why an ordered length is too short to read, or null. */
export function readingProblem(p: Plan): string | null {
  const need = shortest(p, p.hitFrames, p.fps);
  return p.frames >= Math.round(need * p.fps) ? null
    : `${p.seconds} s is too short to read these words: order at least `
      + `${Math.ceil(need * 10) / 10} s`;
}

export function planOf(input: unknown): Plan {
  const o = orderSchema.parse(input) as TitleOrder;
  const fps = o.fps ?? FPS;
  const first = Math.max(ARRIVAL_FRAMES,
    Math.round((o.hits?.[0] ?? 0.5) * fps));
  const second = o.hits?.[1] === undefined ? first + Math.round(fps / 2)
    : Math.max(ARRIVAL_FRAMES, Math.round(o.hits[1] * fps));
  const seconds = o.seconds ?? Math.max(LENGTHS[o.piece],
    Math.ceil(shortest(o, [first, second], fps) * 10) / 10);
  const frames = Math.round(seconds * fps);
  for (const [h, asked] of [[first, o.hits?.[0]], [second, o.hits?.[1]]]) {
    // a hit is judged against the ordered length, never a stretched one
    const limit = asked === undefined ? frames
      : Math.round((o.seconds ?? LENGTHS[o.piece]) * fps);
    if (h! >= limit && (asked !== undefined || o.sub)) {
      throw new Error(`a hit at frame ${h} is outside the ${frames} frames`);
    }
  }
  return { ...o, seconds, frames, fps,
    size: o.size ?? '1080p', hitFrames: [first, second] };
}
