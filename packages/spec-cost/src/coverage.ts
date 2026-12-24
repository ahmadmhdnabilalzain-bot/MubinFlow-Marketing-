// Step 9: takes. Generated seconds are more than film seconds: each
// shot class has a coverage ratio (generated seconds for one second
// kept), and the ratio is met after the first-pass rate from
// media-gen's takes-rate (AIM, nine in ten, unless a measured rate is
// given). A shot longer than one clip is cut into clips first, so a
// 30 s reel is never priced as six 5 s clips.
import { ALARM, AIM, type Report } from "@payroll/marketing-media-gen";
import type { ShotClass, ShotLine } from "./shots";

/** Paid takes of one clip, at most: a third is bought by nobody (4k). */
export const MOST_TAKES = 2;

/** Generated seconds for one second kept: two takes for every class. */
export const RATIO: Record<ShotClass, number> = {
  hero: 2, product: 2, people: 2, plate: 2,
};

/** The longest single clip, seconds (media-gen's storyboard default). */
export const MAX_CLIP_S = 8;

/** The rate to plan with: a measured one when the report has enough
 * assets, else the aim. Never below the alarm line, so a bad run
 * cannot make the plan absurd. */
export function planningRate(report?: Report): number {
  if (!report || report.status === "too-few") return AIM;
  return Math.min(1, Math.max(ALARM, report.share));
}

/** Takes of one shot's clip: the ratio over the first-pass rate,
 * rounded up (a take is a whole paid attempt), never over two. */
export function takesFor(cls: ShotClass, rate: number): number {
  return Math.min(MOST_TAKES, Math.ceil(RATIO[cls] / rate - 1e-9));
}

export interface Coverage {
  shot: string; cls: ShotClass; filmS: number;
  /** Clips the shot is cut into (each at most MAX_CLIP_S). */
  clips: number; clipS: number;
  /** Takes of each clip. */
  takes: number;
  /** Clips x takes. */
  attempts: number;
  generatedS: number;
}

export function coverShot(s: ShotLine, rate: number): Coverage {
  const clips = Math.max(1, Math.ceil(s.seconds / MAX_CLIP_S - 1e-9));
  const clipS = s.seconds / clips;
  const takes = takesFor(s.cls, rate);
  const attempts = clips * takes;
  return { shot: s.id, cls: s.cls, filmS: s.seconds, clips, clipS, takes,
    attempts, generatedS: Math.round(attempts * clipS * 100) / 100 };
}
