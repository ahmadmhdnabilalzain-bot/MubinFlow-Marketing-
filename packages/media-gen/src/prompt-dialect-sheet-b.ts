// What the two video dialects share: they write the owner's sheet B
// (docs/standards/video-sheets.md, LEDGER 4oz) for live action, UGC,
// cinematic and multi-shot work (4pb). The sheet's parts that the
// spec carries are written by the grammar (continuity anchors, subject
// and performance, cinematography, time-coded action and dialogue,
// audio); this file holds part 7, the realism guardrails, the rule
// that Arabic or any other words are never baked into a frame (the
// overlay plan lays them on, 4na), and the shared faults.
import type { Canon } from "./prompt-film-check";
import type { FilmDialect } from "./prompt-dialect-types";
import { performanceFaults } from "./prompt-performance";
import { soundPlain } from "./prompt-grammar-sound";
import type { FilmFamily, FilmSpec, Issue } from "./prompt-types";

/** Sheet B part 7, as one line: physics, then the look. */
export const REALISM = "Realism: no morphing fingers, extra limbs, "
  + "warping labels or floating objects; no waxy skin, over-saturated "
  + "glow, floaty slow motion or background warping.";

/** Words are never drawn by the model: the overlay plan adds them. */
export const NO_WORDS = "No subtitles, captions, signs or on-screen "
  + "text of any kind; any words are laid on afterwards.";

const FAST_SPEECH = 2.5;

/** Dialogue over about 2.5 words a second is not phonetically clear. */
export function speechFault(s: FilmSpec): Issue[] {
  const out: Issue[] = [];
  s.shots.forEach((x, i) => {
    const words = (x.lines ?? []).reduce((n, l) =>
      n + l.text.trim().split(/\s+/).length, 0);
    if (x.seconds && words / x.seconds > FAST_SPEECH) out.push({
      code: "fault-speech-rate", where: `shot ${i + 1}`,
      message: `${words} words in ${x.seconds} s is over about `
        + `${FAST_SPEECH} words a second: cut the lines or lengthen the `
        + "shot (sheet B, part 5)" });
  });
  return out;
}

const MANY_LIMBS = /\b(octopus|tentacles?|many[- ]armed|centipede)\b/i;

/** Many-limbed subjects move unnaturally in a long pass. */
export function limbFault(s: FilmSpec): Issue[] {
  return s.shots.some((x) => MANY_LIMBS.test(`${x.subject} ${x.action}`))
    ? [{ code: "fault-limbs", message: "many-limbed subjects move "
      + "unnaturally: avoid them or keep the shot short" }] : [];
}

const secs = (n: number) => Number.isInteger(n) ? `${n}` : n.toFixed(1);

/** The base both dialects extend: time windows in the head, the
 * guardrails and the no-words line, audio in plain words. */
export function sheetB(family: FilmFamily, head: (n: number) => string,
  faults?: (s: FilmSpec, cs: Canon[]) => Issue[]): FilmDialect {
  return {
    kind: "film", family, unverified: false,
    head: (n, _t, w) => `${head(n)}[${secs(w[0])}-${secs(w[1])} s] `,
    windows: true, cutTo: false, lock: false, lightInText: true,
    styleLabel: "Look", noText: NO_WORDS,
    sound: (s) => soundPlain(s, "Audio"),
    extra: (s) => `${s.shots.length > 1 ? "Hard cuts between shots. "
      : ""}${REALISM}`,
    faults: (s, cs) => [...limbFault(s), ...speechFault(s),
      ...performanceFaults(s),
      ...(faults ? faults(s, cs) : [])],
    fields: () => ({}),
  };
}
