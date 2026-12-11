import { z } from "zod";

const Thumb = z.object({
  time: z.number(),
  sharpness: z.number(),
  brightness: z.number(),
  score: z.number(),
  path: z.string().optional(),
});

export const Shot = z.object({
  index: z.number().int(),
  start: z.number(),
  end: z.number(),
  duration: z.number(),
  thumbnails: z.array(Thumb),
  /** Time of the best thumbnail candidate, null when none could be read. */
  best: z.number().nullable(),
});
export type Shot = z.infer<typeof Shot>;

export const ShotList = z.object({
  version: z.number(),
  fps: z.number(),
  duration: z.number(),
  shots: z.array(Shot),
});
export type ShotList = z.infer<typeof ShotList>;

export const BeatGrid = z.object({
  version: z.number(),
  engine: z.literal("librosa"),
  bpm: z.number(),
  duration: z.number(),
  beats: z.array(z.number()),
  downbeats: z.array(z.number()),
  beatsPerBar: z.number().int(),
  note: z.string(),
});
export type BeatGrid = z.infer<typeof BeatGrid>;

export const Platform = z.enum(["youtube", "instagram", "tiktok",
  "facebook", "spotify", "podcast", "broadcast-eu"]);
export type Platform = z.infer<typeof Platform>;

const Verdict = z.object({
  platform: Platform,
  target: z.number(),
  ceiling: z.number(),
  source: z.string(),
  gainDb: z.number(),
  peakAfterGainDb: z.number(),
  status: z.enum(["ok", "gain-only", "limit-first"]),
  advice: z.string(),
});

export const LoudnessReport = z.object({
  version: z.number(),
  measured: z.object({
    integrated: z.number(),
    range: z.number(),
    truePeak: z.number(),
  }),
  platforms: z.array(Verdict),
});
export type LoudnessReport = z.infer<typeof LoudnessReport>;
