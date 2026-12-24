// Where each clip sits on the timeline, in whole frames: the result
// length of every clip (speed, ramp, hold), and the overlap a join
// makes with the clip before. Frames are the unit, so the same
// timeline always makes the same frames.
import { speedMap, type SpeedMap } from "./speed";
import { videoTrack, type Clip, type Timeline } from "./timeline";

export type Placed = { clip: Clip; start: number; frames: number;
  map: SpeedMap | null; joinFrames: number };

/** Result seconds of one clip. */
export function clipSeconds(c: Clip): { seconds: number;
  map: SpeedMap | null } {
  if (c.hold !== undefined) return { seconds: c.hold, map: null };
  const len = c.out - c.in;
  if (c.ramp) {
    const m = speedMap(c, len);
    return { seconds: m.seconds, map: m };
  }
  return { seconds: len * 100 / c.speed, map: null };
}

/** The clips in order with start and length in frames. */
export function layout(t: Timeline): Placed[] {
  const fps = t.canvas.fps;
  const placed: Placed[] = [];
  let end = 0;
  for (const clip of videoTrack(t)?.items ?? []) {
    const { seconds, map } = clipSeconds(clip);
    const frames = Math.max(1, Math.round(seconds * fps));
    const jf = clip.join && placed.length
      ? Math.min(Math.round(clip.join.seconds * fps), frames,
        (placed.at(-1) as Placed).frames) : 0;
    const start = clip.at !== undefined ? Math.round(clip.at * fps)
      : end - jf;
    placed.push({ clip, start, frames, map, joinFrames: jf });
    end = Math.max(end, start + frames);
  }
  return placed;
}

/** Frames in the whole film: the end of the last clip. */
export const totalFrames = (t: Timeline): number =>
  Math.max(1, ...layout(t).map((p) => p.start + p.frames));

/** The named stills of the film, in seconds: each held clip, and each
 * still a clip names inside its source. The frame-rate check takes them
 * as planned (rule 5ai). */
export const timelineHolds = (t: Timeline):
  { from: number; to: number; name: string }[] => layout(t).flatMap((p) => {
  const at = p.start / t.canvas.fps;
  if (p.clip.hold !== undefined) {
    return [{ from: at, to: at + p.frames / t.canvas.fps,
      name: p.clip.effect! }];
  }
  const on = (s: number) => at + (s - p.clip.in) * 100 / p.clip.speed;
  return (p.clip.stills ?? []).map((x) =>
    ({ from: on(x.from), to: on(x.to), name: x.name }));
});
