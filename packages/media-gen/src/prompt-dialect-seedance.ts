// Seedance 2.5, from its maker's guide: shots numbered in event
// order, a hold line after each, "Cut to" between shots, marks for
// effects and music, references bound one by one with what to
// ignore, and the closing ask for no subtitles. Length, ratio and
// audio are request fields, never words. Wording is ours.
import { clause, type Clause } from "./prompt-assemble";
import type { FilmDialect } from "./prompt-dialect-types";
import { soundMarked } from "./prompt-grammar-sound";
import type { FilmSpec } from "./prompt-types";

function extendText(s: FilmSpec): string {
  const e = s.extend!;
  return e.direction === "forward"
    ? `The last frame of the source shows: ${e.state}. Continue from `
      + "it; the new first frame is that frame."
    : `The new part comes before the source. It must end on the `
      + `source's first frame, which shows: ${e.state}.`;
}

function modes(s: FilmSpec): Clause[] {
  const out: Clause[] = [];
  if (s.mode === "image") out.push(clause("Keep the framing and "
    + "everything in the still unchanged; only motion and camera "
    + "change.", 2, "keep framing"));
  if (s.mode === "frames") out.push(clause("Generate only the "
    + "motion between the two frames.", 2, "transition only"));
  if (s.mode === "edit" && s.edit !== undefined) out.push(clause(
    `Edit scope: ${s.edit.scope}. Change: ${s.edit.change}. Keep `
    + "the framing and length of the source.", 1, "edit"));
  if (s.mode === "extend" && s.extend !== undefined) out.push(clause(
    extendText(s), 1, "extend"));
  return out;
}

export const seedance: FilmDialect = {
  kind: "film", family: "seedance", unverified: false,
  head: (n) => `Shot ${n}. `, cutTo: true, lock: true, windows: false,
  lightInText: true, styleLabel: "Look",
  noText: "No subtitles, no on-screen text.",
  sound: soundMarked, modes,
  fields: (s) => {
    const f: Record<string, string | number | boolean> = {
      mode: s.mode, aspect_ratio: s.aspect,
      generate_audio: s.sound.mode === "set" };
    if (s.mode !== "edit") f.duration = s.seconds;
    return f;
  },
};
