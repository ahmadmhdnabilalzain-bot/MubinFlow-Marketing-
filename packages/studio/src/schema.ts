// The composition: a video described as data.
import { z } from 'zod';

const id = z.string().regex(/^[a-z][a-z0-9-]{0,39}$/,
  'ids are lower-case words with digits and hyphens, e.g. "hero-line"');
const frame = z.number().int().min(0);
const px = z.number().int().min(0).max(4096);

export const canvasSchema = z.strictObject({
  width: z.number().int().min(64).max(4096),
  height: z.number().int().min(64).max(4096),
  fps: z.number().int().min(1).max(120),
  frames: z.number().int().min(1).max(14400),
});

export const safeSchema = z.strictObject({
  top: px, bottom: px, left: px, right: px,
});

export const fontSchema = z.strictObject({
  id,
  lang: z.enum(['en', 'ar']),
  weight: z.number().int().min(100).max(900),
  file: z.string().min(1),
  /** Size multiplier measured for this script against its partner. */
  scale: z.number().min(0.5).max(2).default(1),
});

export const sourceSchema = z.strictObject({
  id,
  kind: z.enum(['footage', 'photograph', 'image', 'sound']),
  path: z.string().min(1),
  /** Footage only: frames a second to read it at. */
  fps: z.number().min(1).max(120).optional(),
});

export const clipSchema = z.strictObject({
  id,
  component: z.string().min(1),
  from: frame,
  to: frame,
  layer: z.number().int().min(0).max(999).optional(),
  props: z.record(z.string(), z.unknown()).default({}),
});

export const trackSchema = z.strictObject({
  id,
  clips: z.array(clipSchema),
});

export const cueSchema = z.strictObject({
  id,
  source: id,
  role: z.enum(['bed', 'effect']),
  at: frame,
  /** Bed only: the frame the bed ends (fades out over fadeOut). */
  to: frame.optional(),
  gainDb: z.number().min(-60).max(12).default(0),
  fadeInFrames: frame.default(0),
  fadeOutFrames: frame.default(0),
});

export const compositionSchema = z.strictObject({
  title: z.string().max(120).optional(),
  canvas: canvasSchema,
  safe: safeSchema,
  fonts: z.array(fontSchema).min(1),
  sources: z.array(sourceSchema).default([]),
  tracks: z.array(trackSchema).min(1),
  cues: z.array(cueSchema).default([]),
});

export type Composition = z.infer<typeof compositionSchema>;
export type Clip = z.infer<typeof clipSchema>;
export type Cue = z.infer<typeof cueSchema>;
export type Source = z.infer<typeof sourceSchema>;
export type FontEntry = z.infer<typeof fontSchema>;
