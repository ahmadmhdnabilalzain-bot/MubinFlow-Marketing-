// MiniMax H3: 4 to 15 seconds at 2K, first and last frame. The
// samples that work lock the palette first, state material rules for
// flat or paper looks, and write shot windows with hard cuts. Wording
// is ours, from those samples; no maker guide was read.
import type { FilmDialect } from "./prompt-dialect-types";
import { plain } from "./prompt-dialect-plain";
import { soundPlain } from "./prompt-grammar-sound";
import type { FilmSpec, Issue } from "./prompt-types";

const secs = (n: number) => Number.isInteger(n) ? `${n}` : n.toFixed(1);
const FLAT = /\b(paper|cut-?out|flat|2d|ink|shadow)\b/i;

/** A flat look with no material rule slips into 3D. */
function material(s: FilmSpec): Issue[] {
  const flat = FLAT.test(s.style ?? "");
  const rule = /\b(nothing is rendered|no 3d|not 3d|flat)\b/i
    .test(s.style ?? "");
  return flat && !rule ? [{ code: "fault-material", message: "a flat "
    + "or paper look slips into 3D without a material rule: say that "
    + "nothing is rendered in 3D" }] : [];
}

export const minimax: FilmDialect = {
  ...plain("minimax", material), windows: true,
  head: (n: number, _t: number, w: [number, number]) =>
    `SHOT ${n}, ${secs(w[0])} to ${secs(w[1])} s: `,
  styleLabel: "Palette lock",
  extra: (s: FilmSpec) => s.shots.length > 1 ? "Hard cuts." : "",
  sound: (s: FilmSpec) => soundPlain(s, "Sound"),
};
