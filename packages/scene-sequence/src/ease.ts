// Easing curves and the eased tracks of a shot.
import type { EaseKind, Settings, Shot } from "./types";

const C1 = 1.70158, C3 = C1 + 1;
const CURVES: Record<EaseKind, (x: number) => number> = {
  linear: (x) => x,
  in: (x) => x * x * x,
  out: (x) => 1 - (1 - x) ** 2,
  inOut: (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2),
  outCubic: (x) => 1 - (1 - x) ** 3,
  outBack: (x) => 1 + C3 * (x - 1) ** 3 + C1 * (x - 1) ** 2,
};

export const ease = (kind: EaseKind, x: number): number =>
  CURVES[kind](Math.min(1, Math.max(0, x)));

// The shot's settings at `t` seconds into it: its own settings, then
// every track laid over them in order (a later track wins while it
// is moving; before it starts it holds its first value only if no
// earlier track already set the parameter).
export function setAt(shot: Shot, t: number): Settings {
  const out: Settings = { ...(shot.set ?? {}) };
  for (const k of shot.tracks ?? []) {
    const a = k.start ?? 0, b = k.end ?? shot.seconds;
    const done = t >= b || b <= a ? 1 : (t - a) / (b - a);
    if (t < a && k.param in out && !(k.param in (shot.set ?? {}))) continue;
    out[k.param] = k.from + (k.to - k.from) * ease(k.ease ?? "inOut", done);
  }
  return out;
}
