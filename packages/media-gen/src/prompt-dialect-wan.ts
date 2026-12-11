// Wan, and Happy Wan for the long pass. Read 2026-12-11:
// Alibaba Cloud Model Studio, "Text-to-video image-to-video prompt
// guide" (alibabacloud.com/help/en/model-studio/text-to-video-prompt)
// and "Wan2.7-T2V" API page; QwenCloud "Wan3.0 video generation" and
// "HappyWan" (qwencloud.com/models/happywan).
// WAN is verified for the wording below:
// - Multi-shot: a one-line overall idea, then "Shot 1 [0-3 s] ..."
//   with a number and a window each; "Hard cut transition" between
//   shots; a single shot is asked for in words ("Generate a single
//   shot"), as the `shot_type` field has no effect on Wan 2.7. The
//   Wan 3.0 page says 4 to 6 seconds a shot.
// - Exact on-screen text is approximate and lip sync to exact words
//   is not reliable (the guide's own avoid list): both warn.
// - Ratio, duration and prompt rewriting are request fields. The
//   field names kept here are the host catalogue's; the maker's API
//   names them ratio, duration and prompt_extend. The Wan 2.7 text
//   page gives 2 to 15 s; Wan 3.0 gives 2 to 30 s (limits file: 30).
// HAPPY WAN stays unverified: its page states 45 s in one pass, up
// to 70 references and multi-shot with timestamps, but no prompting
// guide of its own was found. The wording below is the shared form.
// Not found: any maker figure for prompt length.
import type { Canon } from "./prompt-film-check";
import type { FilmDialect } from "./prompt-dialect-types";
import { limbFault, plain } from "./prompt-dialect-plain";
import { soundPlain } from "./prompt-grammar-sound";
import type { FilmSpec, Issue } from "./prompt-types";

const secs = (n: number) => Number.isInteger(n) ? `${n}` : n.toFixed(1);

/** Wan's own faults: many limbs, exact words, shots off 4 to 6 s. */
export function wanFaults(s: FilmSpec): Issue[] {
  const out: Issue[] = [...limbFault(s)];
  if (s.shots.some((x) => (x.lines ?? []).length > 0)) out.push({
    code: "fault-lipsync", message: "Wan does not lip-sync exact "
      + "words reliably: keep the lines short, or add speech later" });
  if (s.shots.length > 1 && s.shots.some((x) => x.seconds !== undefined
    && (x.seconds < 4 || x.seconds > 6))) out.push({
    code: "fault-shot-length", message: "Wan 3.0 is written for "
      + "shots of 4 to 6 seconds each: split or merge the shots" });
  return out;
}

export const wan: FilmDialect = {
  ...plain("wan", wanFaults), unverified: false, windows: true,
  head: (n: number, _t: number, w: [number, number]) =>
    `Shot ${n} [${secs(w[0])}-${secs(w[1])} s] `,
  extra: (s: FilmSpec) => s.shots.length > 1
    ? "Generate a multi-shot video. Hard cut transition between shots."
    : "Generate a single shot.",
};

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
