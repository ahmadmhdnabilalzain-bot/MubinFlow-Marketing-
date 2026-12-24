// Frames out of the page: sub-frames centred on the frame time across
// the shutter, averaged (media.ts), spread over the pool of pages.
// With samples 'auto' a frame is first sampled four times; where the
// picture moves far between neighbouring sub-frames it is sampled
// again, finer, up to a limit, so a fast camera move is smooth blur
// and not four ghosts.
import { averagePngs, blurTimes } from '../media';
import { stepDifferences } from './motion';
import type { FrameMeta, PageState, Session } from './session';

export interface CaptureSpec {
  fps: number;
  /** A number of sub-frames, or 'auto' (see above). */
  samples: number | 'auto';
  /** Upper limit for 'auto'. */
  maxSamples: number;
  /** Shutter as a share of the frame interval. */
  shutter: number;
  /** Keep the frames' transparency (the session must be transparent). */
  alpha?: boolean;
  seconds: number;
  /** Time the whole job must end by (ms since epoch). */
  deadline: number;
}

/** Mean difference between neighbouring sub-frames, 0 to 1, that the
 * eye takes as smooth: above it the steps show as ghosts. */
export const SMOOTH_STEP = 0.003;

/** Seconds at which n sub-frames of output frame f are taken. */
export function sampleTimes(f: number, n: number, c: CaptureSpec): number[] {
  return blurTimes(f, n, c.shutter).map((x) =>
    Math.min(c.seconds, Math.max(0, x / c.fps)));
}

async function take(
  s: Session, p: PageState, f: number, n: number, c: CaptureSpec,
): Promise<Buffer[]> {
  const shots: Buffer[] = [];
  const times = sampleTimes(f, n, c);
  for (const [i, t] of times.entries()) {
    const meta: FrameMeta = { frame: f, frameTime: f / c.fps, sub: i,
      subs: n, fps: c.fps };
    shots.push(await s.shot(p, t, meta));
  }
  return shots;
}

/** How many sub-frames the measured steps ask for. */
export function samplesAsked(step: number, from: number, max: number)
  : number {
  if (step <= SMOOTH_STEP) return from;
  return Math.min(max, Math.max(from, Math.ceil(1 + (from - 1)
    * (step / SMOOTH_STEP))));
}

async function oneFrame(
  s: Session, p: PageState, f: number, c: CaptureSpec,
): Promise<Buffer> {
  if (c.samples !== 'auto') {
    const shots = await take(s, p, f, c.samples, c);
    return shots.length === 1 ? shots[0] as Buffer
      : averagePngs(shots, null, c.alpha);
  }
  const first = await take(s, p, f, 4, c);
  const step = Math.max(...await stepDifferences(first));
  const n = samplesAsked(step, 4, c.maxSamples);
  if (n === 4) return averagePngs(first, null);
  return averagePngs(await take(s, p, f, n, c), null);
}

/** PNG bytes of output frames, in the order asked. */
export async function captureFrames(
  s: Session, frames: readonly number[], c: CaptureSpec,
): Promise<Buffer[]> {
  const out: Buffer[] = new Array(frames.length);
  let next = 0;
  const work = async (p: PageState): Promise<void> => {
    while (next < frames.length) {
      if (Date.now() > c.deadline) throw new Error('job-time');
      const i = next++;
      out[i] = await oneFrame(s, p, frames[i] as number, c);
    }
  };
  await Promise.all(s.pages.map(work));
  return out;
}
