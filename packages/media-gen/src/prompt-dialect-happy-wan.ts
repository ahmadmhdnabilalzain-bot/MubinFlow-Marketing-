// Happy Wan, written as sheet B. Request fields from the REST pages
// read 2026-12-18 (docs.higgsfield.ai/docs/models/happy-wan/*): the
// workflow is the endpoint, so no mode is sent; duration 2 to 45,
// aspect_ratio, generate_audio. No maker prompting guide was read.
// A known fault from the maker's page: liquid and dust particles
// flicker, and faces drift in close-ups after a cut.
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
  unverified: true,
  fields: (s) => ({ aspect_ratio: s.aspect, duration: s.seconds,
    generate_audio: s.sound.mode === "set" }),
};
