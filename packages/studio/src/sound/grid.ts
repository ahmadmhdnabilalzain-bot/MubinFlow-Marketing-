// Beat grid: tempo as frames. Each beat is rounded from its exact
// time, never accumulated from a rounded step, so nothing drifts.

export interface GridSpec {
  bpm: number;            // 60 to 180
  fps: number;
  /** Frames of the piece: beats at or after this are not listed. */
  frames: number;
  offsetFrames?: number;  // where beat 0 falls (fractional allowed)
  beatsPerBar?: number;   // time signature numerator, default 4
  subdivisions?: number;  // per beat, default 1
  /** Off-beat delay as a share of a subdivision, 0 to 30 per cent. */
  swing?: number;
  /** Accent per beat in the bar (0 none, 1 normal, 2 strong). */
  accents?: number[];
}

export interface Beat {
  frame: number;      // rounded
  exact: number;      // unrounded, in frames
  bar: number;
  beat: number;       // 0-based in the bar
  sub: number;        // 0 on the beat
  accent: number;
}

export const BPM_RANGE = [60, 180] as const;
export const MAX_SWING = 30;

/** Exact frame of beat n at the tempo (no rounding). */
export const beatExact = (n: number, bpm: number, fps: number): number =>
  (n * 60 * fps) / bpm;

export function beatGrid(spec: GridSpec): Beat[] {
  const [lo, hi] = BPM_RANGE;
  if (spec.bpm < lo || spec.bpm > hi) {
    throw new Error(`bpm ${spec.bpm} outside ${lo} to ${hi}`);
  }
  const per = spec.beatsPerBar ?? 4;
  const subs = Math.max(1, Math.floor(spec.subdivisions ?? 1));
  const swing = Math.min(MAX_SWING, Math.max(0, spec.swing ?? 0)) / 100;
  const off = spec.offsetFrames ?? 0;
  const acc = spec.accents ?? [2, ...Array<number>(per - 1).fill(1)];
  const out: Beat[] = [];
  for (let n = 0; ; n++) {
    for (let s = 0; s < subs; s++) {
      // The off subdivisions of each pair are delayed by the swing.
      const shift = s % 2 === 1 ? swing : 0;
      const exact = off + beatExact(n + (s + shift) / subs, spec.bpm,
        spec.fps);
      if (exact >= spec.frames) return out;
      const beat = n % per;
      out.push({ frame: Math.round(exact), exact, bar: Math.floor(n / per),
        beat, sub: s, accent: s === 0 ? (acc[beat] ?? 1) : 0 });
    }
  }
}

/** The beat frame nearest to `frame` if within `tol` frames, else null. */
export function snapToBeat(frame: number, beats: Beat[], tol = 2)
  : number | null {
  let best: number | null = null;
  for (const b of beats) {
    const d = Math.abs(b.frame - frame);
    if (d <= tol && (best === null || d < Math.abs(best - frame))) {
      best = b.frame;
    }
  }
  return best;
}

/** True if cutting on every one of these beats gives a flicker: two
 * cuts under 8 frames apart at 30 fps (the specification's misuse). */
export function cutsTooDense(frames: number[], fps: number): boolean {
  const min = Math.round((8 * fps) / 30);
  return frames.some((f, i) => i > 0 && f - (frames[i - 1] as number) < min);
}
