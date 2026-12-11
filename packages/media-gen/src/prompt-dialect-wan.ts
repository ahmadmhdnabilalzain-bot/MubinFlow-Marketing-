// Wan, and Happy Wan for the long pass. Wan is the plain form with
// one known fault. Happy Wan carries 20 to 45 seconds and many shots
// with one cast: numbered shots that repeat the recurring features,
// hard cuts stated once, and every cut reopening on the reference.
// Ratio is a request field: the prompt line is ignored.
import type { Canon } from "./prompt-film-check";
import type { FilmDialect } from "./prompt-dialect-types";
import { limbFault, plain } from "./prompt-dialect-plain";
import { soundPlain } from "./prompt-grammar-sound";
import type { FilmSpec, Issue } from "./prompt-types";

export const wan = plain("wan", limbFault);

const FLICKER = /\b(liquid|water|dust|smoke|sparks?|rain|confetti)\b/i;

function faults(s: FilmSpec, cs: Canon[]): Issue[] {
  const out: Issue[] = [...limbFault(s)];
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
  ...plain("happy-wan"),
  head: (n) => `SHOT ${n}. `, faults,
  extra: (s) => s.shots.length > 1
    ? "Hard cuts, no transitions, natural speed." : "",
  sound: (s) => soundPlain(s, "SOUND"),
};
