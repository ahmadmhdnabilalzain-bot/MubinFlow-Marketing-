// Which recording frame is on the screen at a moment of the clip.
// Pure: the clip, a preview and a test all read the same numbers.

export type ScreenEnd = "loop" | "hold" | "pingpong";
export const SCREEN_ENDS: readonly ScreenEnd[] = ["loop", "hold",
  "pingpong"];

export type ScreenTiming = {
  /** How many frames were decoded from the recording. */
  frames: number;
  /** The rate they were decoded at. */
  fps: number;
  /** 0.25 to 4: how fast the recording plays against the clip. */
  speed: number;
  /** What the screen does when the recording runs out. */
  end: ScreenEnd;
};

/** The index of the recording frame shown `t` seconds into the clip. */
export function screenFrameIndex(w: ScreenTiming, t: number): number {
  if (!(w.frames >= 1)) throw new Error("mockup-screen: no frames");
  const at = Math.floor(Math.max(0, t) * w.speed * w.fps + 1e-6);
  const n = w.frames;
  if (w.end === "hold" || n === 1) return Math.min(at, n - 1);
  if (w.end === "loop") return at % n;
  const period = 2 * (n - 1), k = at % period;
  return k < n ? k : period - k;
}

/** How long the recording, as decoded, plays at `speed`. */
export function screenPlaySeconds(w: ScreenTiming): number {
  return w.frames / w.fps / w.speed;
}
