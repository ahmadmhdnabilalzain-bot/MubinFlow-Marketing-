// The composition: a video described as data.
import { filmSizeProblem } from '../../../org/film-sizes.mjs';
import { MAKER_FPS } from '../../../tools/lib/frame-rate.mjs';
import { z } from 'zod';

const id = z.string().regex(/^[a-z][a-z0-9-]{0,39}$/,
  'ids are lower-case words with digits and hyphens, e.g. "hero-line"');
const frame = z.number().int().min(0);
const px = z.number().int().min(0).max(4096);

export const canvasSchema = z.strictObject({
  width: z.number().int().min(64).max(4096),
  height: z.number().int().min(64).max(4096),
  fps: z.number().int().min(MAKER_FPS.min).max(MAKER_FPS.max),
  frames: z.number().int().min(1).max(14400),
}).superRefine((c, ctx) => {
  // a moving composition is a film (5ay); a single still is not
  const why = c.frames > 1 ? filmSizeProblem(c.width, c.height) : null;
  if (why) ctx.addIssue({ code: 'custom', message: why });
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
  kind: z.enum(['footage', 'photograph', 'image', 'sequence', 'sound']),
  /** A file; for a sequence, a pattern like frames/%05d.png. */
  path: z.string().min(1),
  /** Footage and sequences: frames a second to read them at. */
  fps: z.number().min(1).max(120).optional(),
  /** Footage and sequences: keep the alpha channel (PNG frames). */
  alpha: z.boolean().default(false),
});

/** How frames are captured; none of it changes what a frame shows. */
export const renderSchema = z.strictObject({
  /** Sub-frames averaged for motion blur; 1 is off. */
  blurSamples: z.number().int().min(1).max(32).default(1),
  /** Share of the frame interval the shutter is open, up to 0.9: every
 * sub-frame then rounds to its own whole frame. */
  shutter: z.number().min(0.05).max(0.9).default(0.5),
  /** Internal scale: 2 draws at twice the size and downsamples. */
  scale: z.number().int().min(1).max(3).default(1),
}).default({ blurSamples: 1, shutter: 0.5, scale: 1 });

export const clipSchema = z.strictObject({
  id,
  component: z.string().min(1),
  from: frame,
  to: frame,
  layer: z.number().int().min(0).max(999).optional(),
  /** Frames of the clip's own timeline already played at its first
   * frame: the clip starts settled or mid-motion (a hook frame). */
  preroll: z.number().int().min(0).max(600).default(0),
  props: z.record(z.string(), z.unknown()).default({}),
});

export const trackSchema = z.strictObject({
  id,
  clips: z.array(clipSchema),
  /** Camera depth: larger is farther, so the camera moves it less. */
  depth: z.number().min(0.25).max(20).default(1),
  /** A fixed track is never moved by the camera (text that stays). */
  fixed: z.boolean().default(false),
});

const kind = z.string().min(1);
const params = z.record(z.string(), z.unknown()).default({});

/** A transition between two clips over a window of frames. */
export const joinSchema = z.strictObject({
  id, kind, out: id, in: id, at: frame,
  frames: z.number().int().min(2).max(600), props: params,
});

export const moveSchema = z.strictObject({
  id, kind, from: frame, to: frame, props: params,
});

export const cameraSchema = z.strictObject({
  moves: z.array(moveSchema).default([]),
}).default({ moves: [] });

/** A step on every output frame (from and to bound it, optionally). */
export const finishStepSchema = z.strictObject({
  id, kind, from: frame.optional(), to: frame.optional(), props: params,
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
  joins: z.array(joinSchema).default([]),
  camera: cameraSchema,
  finish: z.array(finishStepSchema).default([]),
  render: renderSchema,
});

export type Composition = z.infer<typeof compositionSchema>;
export type Clip = z.infer<typeof clipSchema>;
export type Join = z.infer<typeof joinSchema>;
export type Move = z.infer<typeof moveSchema>;
export type FinishStep = z.infer<typeof finishStepSchema>;
export type Cue = z.infer<typeof cueSchema>;
export type Source = z.infer<typeof sourceSchema>;
export type RenderSettings = z.infer<typeof renderSchema>;
export type FontEntry = z.infer<typeof fontSchema>;
