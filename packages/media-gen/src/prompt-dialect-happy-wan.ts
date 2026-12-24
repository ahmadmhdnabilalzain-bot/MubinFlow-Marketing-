// Happy Wan, written as sheet B. The maker's own guide, read
// 2026-12-23, is in the pool: docs/benchmarks/makers/video-happy-wan.md
// (writing) and video-happy-wan-road.md (fields). Request fields: the
// endpoint is the workflow, so no mode is sent; duration 2 to 45,
// aspect_ratio, audio (the name at fal and at the maker).
// The particle flicker and the face drift after a cut are reported from
// our own tests; no page of the maker names them.
import type { Canon } from "./prompt-film-check";
import { sheetB } from "./prompt-dialect-sheet-b";
import type { FilmDialect } from "./prompt-dialect-types";
import type { FilmSpec, Issue } from "./prompt-types";

const FLICKER = /\b(liquid|water|dust|smoke|sparks?|rain|confetti)\b/i;

function faults(s: FilmSpec, cs: Canon[]): Issue[] {
  const out: Issue[] = [];
  if (s.shots.some((x) => FLICKER.test(x.action))) out.push({
    code: "fault-particles", message: "liquid and dust particles "
      + "flicker in Happy Wan: shorten the shot or say fewer particles" });
  const tight = cs.filter((c) => c.size.includes("close")).length;
  if (s.shots.length > 1 && tight > 2) out.push({ code: "fault-face-drift",
    message: "faces drift in close-ups after a cut: repeat the face "
      + "line in each shot, or reopen on the reference" });
  return out;
}

export const happyWan: FilmDialect = {
  ...sheetB("happy-wan", (n) => `SHOT ${n} `, faults),
  unverified: false,
  // an edit follows its source's shape and length, an extend its shape
  fields: (s) => ({
    ...(s.mode === "edit" || s.mode === "extend"
      ? {} : { aspect_ratio: s.aspect }),
    ...(s.mode === "edit" ? {} : { duration: s.seconds }),
    audio: s.sound.mode === "set" }),
};
