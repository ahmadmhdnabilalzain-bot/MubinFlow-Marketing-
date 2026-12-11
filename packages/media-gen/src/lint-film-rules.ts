// The fault rules (CB43). Each takes the prompt body and returns a
// warning or nothing. Source: higgsfield-cookbook-4.md, "Named film
// faults", read 2026-12-10; item B6 of docs/research/media-repos-build.
import { speechSeconds } from "./speech-timing";
import { issue, type Issue } from "./prompt-types";
import {
  CHAIN, DISTANCE, DURATION, ENDPOINT, END_STATE, GROUP, HEADCOUNT,
  MANIPULATE, MOUTH, MOVE_WORDS, NEGATIVE, PLURAL_WALKERS, WALK, WALK_LOCK,
  CYCLE, FILLER, ZOOM,
} from "./lint-film-vocab";

export type FilmLintOptions = {
  /** Clip length, for the spoken-line rule. */
  seconds?: number;
  /** True where the model has a negative-prompt field. */
  negativeField?: boolean;
};
export type Rule = (t: string, o: FilmLintOptions) => Issue | undefined;

const PHASED = /\b(then|first|second|phase|after \d|from \d+s)\b/i;

export const stackedMoves: Rule = (t) => {
  const named = Object.keys(MOVE_WORDS)
    .filter((k) => MOVE_WORDS[k]!.test(t));
  if (named.length < 2 || PHASED.test(t)) return undefined;
  return issue("film-stacked-moves", `${named.length} camera moves `
    + `(${named.join(", ")}) in one go: keep one dominant move, or `
    + "write the rest as timed phases");
};

export const bareZoom: Rule = (t) => {
  if (!ZOOM.test(t)) return undefined;
  if (DISTANCE.test(t) && DURATION.test(t)) return undefined;
  return issue("film-bare-zoom", "\"zoom\" with no distance and time: "
    + "say it as a physical move (\"dolly in 1 metre over 4 seconds\")");
};

export const negativePhrase: Rule = (t, o) => {
  if (o.negativeField === true || !NEGATIVE.test(t)) return undefined;
  return issue("film-negative-phrase", "this model has no negative "
    + "field: write what is seen, not what to avoid");
};

const quoted = (t: string): string[] =>
  [...t.matchAll(/"([^"]+)"|“([^”]+)”|\{([^}]+)\}/g)]
    .map((m) => m[1] ?? m[2] ?? m[3] ?? "");

export const shortLine: Rule = (t, o) => {
  const lines = quoted(t);
  if (lines.length === 0 || o.seconds === undefined) return undefined;
  const said = speechSeconds(lines.join(" "));
  if (said >= o.seconds / 2 || MOUTH.test(t)) return undefined;
  return issue("film-short-line", `the line takes about ${said.toFixed(1)}`
    + ` s of a ${o.seconds} s clip: say the mouth state of every face, `
    + "or fill the window, or shorten the clip");
};

export const noEndState: Rule = (t) =>
  END_STATE.test(t) ? undefined : issue("film-no-end-state",
    "no finished state named: say how the action ends as a visible fact");

export const walkNoCycle: Rule = (t) =>
  WALK.test(t) && !CYCLE.test(t) ? issue("film-walk-no-cycle",
    "walking with no step cycle: state it (\"heel first, strict "
    + "left-right\") or design the walk out of the shot") : undefined;

export const walkersNoLock: Rule = (t) =>
  WALK.test(t) && PLURAL_WALKERS.test(t) && !WALK_LOCK.test(t)
    ? issue("film-walkers-no-lock", "more than one walker with no lock: "
      + "\"shoulder to shoulder, same head size\"") : undefined;

export const moveNoEndpoint: Rule = (t) => {
  const moving = Object.values(MOVE_WORDS).some((r) => r.test(t));
  return moving && !ENDPOINT.test(t) ? issue("film-move-no-endpoint",
    "a camera move with no endpoint: name where it stops") : undefined;
};

export const noCauseChain: Rule = (t) => {
  if (!MANIPULATE.test(t)) return undefined;
  const links = CHAIN.filter((r) => r.test(t)).length;
  return links >= 2 ? undefined : issue("film-no-cause-chain",
    "a hand manipulates something with no cause written: starting "
    + "structure, what holds it, where the force goes, what the "
    + "material does, the finished state");
};

export const groupNoCount: Rule = (t) =>
  GROUP.test(t) && !HEADCOUNT.test(t) ? issue("film-no-headcount",
    "a group with no headcount: lock the number and left-to-right "
    + "order") : undefined;

export const fillerWords: Rule = (t) => {
  const hit = Object.keys(FILLER)
    .filter((w) => new RegExp(`\\b${w}\\b`, "i").test(t));
  if (hit.length === 0) return undefined;
  return issue("film-filler", hit.map((w) => `"${w}": ${FILLER[w]}`)
    .join("; "));
};

export const RULES: Rule[] = [
  stackedMoves, bareZoom, negativePhrase, shortLine, noEndState,
  walkNoCycle, walkersNoLock, moveNoEndpoint, noCauseChain, groupNoCount,
  fillerWords,
];
