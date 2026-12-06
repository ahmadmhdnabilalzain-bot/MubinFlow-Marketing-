// Frames out of the page: sub-frames centred on the frame time across
// the shutter, averaged (media.ts), spread over the pool of pages.
import { averagePngs, blurTimes } from '../media';
import type { PageState, Session } from './session';

export interface CaptureSpec {
  fps: number;
  samples: number;
  /** Shutter as a share of the frame interval. */
  shutter: number;
  /** Output size when the page is captured at another scale. */
  size: { w: number; h: number } | null;
  seconds: number;
  /** Time the whole job must end by (ms since epoch). */
  deadline: number;
}

/** Seconds at which the sub-frames of output frame f are taken. */
export function sampleTimes(f: number, c: CaptureSpec): number[] {
  return blurTimes(f, c.samples, c.shutter).map((x) =>
    Math.min(c.seconds, Math.max(0, x / c.fps)));
}

async function oneFrame(
  s: Session, p: PageState, f: number, c: CaptureSpec,
): Promise<Buffer> {
  const shots: Buffer[] = [];
  for (const t of sampleTimes(f, c)) shots.push(await s.shot(p, t));
  return shots.length === 1 ? shots[0] as Buffer
    : averagePngs(shots, null);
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
