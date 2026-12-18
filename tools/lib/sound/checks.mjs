// The rules, as one function: a catalogue row either passes or says
// why not. The tests call it on real rows and on planted faults.
import { TARGETS } from "./targets.mjs";

const CLIP = 0.999;

export function judgeRow(r) {
  const t = TARGETS[r.kind], why = [];
  if (!t) return [`unknown kind ${r.kind}`];
  if (!Number.isFinite(r.lufs)) why.push("no loudness measured");
  else if (Math.abs(r.lufs - t.lufs) > t.tol
    && !(r.limited && r.lufs < t.lufs)) {
    why.push(`${r.lufs} LUFS is not within ${t.tol} LU of ${t.lufs}`);
  }
  if (!(r.truePeakDb <= t.tp + 0.05)) {
    why.push(`true peak ${r.truePeakDb} dBTP is over ${t.tp}`);
  }
  if (r.samplePeak >= CLIP) why.push("a sample reaches full scale");
  if (r.seconds < t.min || r.seconds > t.max) {
    why.push(`${r.seconds} s is outside ${t.min} to ${t.max} s`);
  }
  if (!r.tags?.length) why.push("no tags");
  return why;
}

/** An ambience bed must loop: the join must not jump. */
export function seamJump(x) {
  return Math.abs(x[0] - x[x.length - 1]);
}
