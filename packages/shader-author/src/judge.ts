// Turns what the browser measured into refusals: blank, still, heavy,
// or a loop that jumps at the seam.
import type { Inspect, Refusal } from "./types";

export const LIMITS = { blank: 0.02, still: 0.003, ms: 250,
  seamTimes: 3, seamFloor: 0.01 };

export function judge(m: Inspect, limits = LIMITS): Refusal[] {
  const out: Refusal[] = [];
  if (m.spread < limits.blank) out.push({ code: "blank", message:
    `the picture is flat (spread ${m.spread.toFixed(3)}); draw something` });
  if (m.motion < limits.still) out.push({ code: "static", message:
    `nothing moves over the loop (change ${m.motion.toFixed(4)}); `
    + "animate it with u_a" });
  if (m.seam > m.step * limits.seamTimes + limits.seamFloor)
    out.push({ code: "no-loop", message: "the last frame does not meet "
      + `the first (jump ${m.seam.toFixed(3)} against ${m.step.toFixed(3)}`
      + " a step); use u_a only in whole-number sin, cos or lp" });
  if (m.ms > limits.ms) out.push({ code: "heavy-measured", message:
    `a frame took ${Math.round(m.ms)} ms at the check size; the most is `
    + `${limits.ms}` });
  return out;
}
