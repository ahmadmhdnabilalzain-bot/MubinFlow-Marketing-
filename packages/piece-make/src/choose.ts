// Choosing the best take of a clip by what was measured. A take with a
// fault is refused with its reason; of those left, the sharpest wins
// (motion breaks a tie), so the choice can be read back from the log.
import type { TakeMeasure } from "./measure";

/** What a take must be. */
export interface Want { width: number; height: number; seconds: number }

/** Shorter than the clip by more than this is too short, seconds. */
export const LENGTH_SLACK = 0.12;
/** Less change between frames than this is a frozen picture. */
export const MIN_MOTION = 0.3;
/** Below this share of the sharpest take's edge strength is a blur. */
export const MIN_SHARP_SHARE = 0.6;
/** An edge strength under this is blurred whatever the others are. */
export const MIN_SHARP = 6;

export interface Verdict {
  take: number; file: string; measure: TakeMeasure;
  reasons: string[]; ok: boolean;
}

/** The faults of one take; `best` is the sharpest of the set. */
export function faultsOf(m: TakeMeasure, want: Want, best: number):
string[] {
  const out: string[] = [];
  if (m.width !== want.width || m.height !== want.height) {
    out.push(`wrong frame size ${m.width}x${m.height}, `
      + `wanted ${want.width}x${want.height}`);
  }
  if (m.seconds < want.seconds - LENGTH_SLACK) {
    out.push(`too short: ${m.seconds.toFixed(2)} s, wanted `
      + `${want.seconds.toFixed(2)} s`);
  }
  if (m.motion < MIN_MOTION) {
    out.push(`frozen: motion ${m.motion.toFixed(2)} under ${MIN_MOTION}`);
  }
  if (m.sharpness < MIN_SHARP || m.sharpness < best * MIN_SHARP_SHARE) {
    out.push(`blurred: sharpness ${m.sharpness.toFixed(1)} against `
      + `${best.toFixed(1)} for the sharpest take`);
  }
  return out;
}

/** Judges every take of a clip against the wanted size and length. */
export function judgeTakes(takes: { take: number; file: string;
  measure: TakeMeasure }[], want: Want): Verdict[] {
  // Only takes of the right size and length set the sharpness yardstick,
  // so a wrong-size take cannot make the right ones look blurred.
  const sound = takes.filter((t) => t.measure.width === want.width
    && t.measure.height === want.height
    && t.measure.seconds >= want.seconds - LENGTH_SLACK);
  const best = Math.max(0, ...sound.map((t) => t.measure.sharpness));
  return takes.map((t) => {
    const reasons = faultsOf(t.measure, want, best);
    return { ...t, reasons, ok: reasons.length === 0 };
  });
}

/** The best of the takes that passed, or null when none did. */
export function bestOf(v: Verdict[]): Verdict | null {
  const ok = v.filter((x) => x.ok);
  ok.sort((a, b) => b.measure.sharpness - a.measure.sharpness
    || b.measure.motion - a.measure.motion || a.take - b.take);
  return ok[0] ?? null;
}
