// Reverse engineering: a structured breakdown of a reference piece
// (what the sample files record) back to the model-free shot spec, so
// we can make its idea and not its copy. What the breakdown does not
// say is named as missing; nothing is guessed. Subject, cause and end
// state are never in a breakdown, so they always come from a person.
import {
  issue, refuse, type Issue, type Shot,
} from "./prompt-types";
import type {
  Breakdown, BreakdownShot, FilmBreakdown, FilmReverse, PictureBreakdown,
  PictureReverse, Reverse, ShotDraft,
} from "./prompt-reverse-types";
import { readOne, readSize } from "./prompt-reverse-words";
import { canon } from "./prompt-vocab";

function timeline(shots: BreakdownShot[]): Issue[] {
  const out: Issue[] = [];
  if (shots.length === 0) out.push(issue("no-shots",
    "a breakdown with no shots cannot be read back"));
  let t = 0;
  for (const [i, s] of shots.entries()) {
    const at = `shots[${i}]`;
    if (!(s.to > s.from)) out.push(issue("range", "the range must "
      + "end after it starts", at));
    else if (s.from < t) out.push(issue("overlap", `starts at ${s.from} `
      + `but the last shot ran to ${t}`, at));
    else if (s.from > t) out.push(issue("gap", `starts at ${s.from} `
      + `after ${t}: a shot is missing from the breakdown`, at));
    t = Math.max(t, s.to);
  }
  return out;
}

function draftShot(b: BreakdownShot, i: number, u: Issue[]): ShotDraft {
  const at = `shots[${i}]`;
  const shot: Partial<Shot> = { seconds: +(b.to - b.from).toFixed(2) };
  const missing: string[] = [];
  const take = (k: "size" | "angle" | "move" | "speed",
    r: { value?: string; why?: string }, need: boolean) => {
    if (r.value !== undefined) shot[k] = r.value;
    else {
      if (need) missing.push(k);
      u.push(issue("unread", r.why ?? k, `${at}.${k}`));
    }
  };
  take("size", readSize(b.framing), true);
  take("angle", readOne("angle", b.angle), false);
  take("move", readOne("move", b.camera), false);
  if (b.camera !== undefined && /\bslow/i.test(b.camera)) shot.speed =
    "slow";
  if (b.action === undefined || b.action.trim() === "") missing.push(
    "action"); else shot.action = b.action;
  if (b.light !== undefined && b.light.trim() !== "") shot.light =
    canon("light", b.light) ?? b.light;
  if (b.held !== undefined) shot.holds = [b.held];
  missing.push("subject");
  return { shot, missing, advised: ["cause", "endState"],
    evidence: [b.framing, b.angle, b.camera]
      .filter((x): x is string => x !== undefined) };
}

function film(b: FilmBreakdown): Reverse {
  const bad = timeline(b.shots);
  if (bad.length > 0) return refuse(...bad);
  const unknowns: Issue[] = [];
  const drafts = b.shots.map((s, i) => draftShot(s, i, unknowns));
  const sound = [...(b.sound === undefined ? [] : [b.sound]),
    ...b.shots.map((s) => s.sound).filter((x): x is string =>
      x !== undefined)];
  const r: FilmReverse = { ok: true, kind: "film",
    seconds: b.shots[b.shots.length - 1]!.to, drafts, unknowns, sound };
  return r;
}

function picture(b: PictureBreakdown): Reverse {
  const missing = ["use", "scene", "subject", "kind"];
  const unknowns: Issue[] = [];
  const draft: PictureReverse["draft"] = {};
  if (b.frame !== undefined) draft.framing = b.frame;
  if (b.light !== undefined) draft.light = b.light;
  if (b.colour !== undefined) draft.style = b.colour;
  if (b.detail !== undefined) draft.details = b.detail;
  if (b.held !== undefined) draft.keep = [b.held];
  if (b.text !== undefined && !/^none/i.test(b.text.trim())) {
    unknowns.push(issue("text-in-reference", "the reference carries "
      + "words; our picture asks for none: leave a clean zone"));
  }
  return { ok: true, kind: "picture", draft, missing, unknowns };
}

/** A breakdown read back as a draft of the model-free spec. */
export function reverse(b: Breakdown): Reverse {
  return b.kind === "film" ? film(b) : picture(b);
}

/** A draft and what the writer supplies, as a shot, or the refusal. */
export function completeShot(d: ShotDraft, fill: Partial<Shot>):
{ ok: true; shot: Shot } | { ok: false; refusals: Issue[] } {
  const shot = { ...d.shot, ...fill };
  const left = d.missing.filter((k) =>
    (shot as Record<string, unknown>)[k] === undefined);
  if (left.length > 0) return refuse(...left.map((k) => issue("missing",
    `${k} is not in the breakdown and was not supplied`, k)));
  return { ok: true, shot: shot as Shot };
}
