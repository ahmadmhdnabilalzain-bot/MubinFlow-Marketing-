// Seedance 2.5 prompts. The mode is chosen before the prompt, because
// each mode has its own contract: from words, from a still, between
// two stills, from references, edit and extend. Shots are numbered in
// event order, each ends in a lock line, references are bound one by
// one with what to ignore, sound uses the guide's marks, and the
// prompt ends "no subtitles, no on-screen text". Length, ratio and
// audio are request fields, never words. Does the same job as the
// prompt compiler of Emily2040/seedance-2.0; written by us, no code
// copied.
import { clause, type Clause } from "./prompt-assemble";
import {
  checkFilm, checkShot, type Canon,
} from "./prompt-film-check";
import { finish, type Fields } from "./prompt-finish";
import { bindAll, checkRefs } from "./prompt-refs";
import { lockLine, shotText } from "./prompt-shot-text";
import {
  issue, refuse, type BuildResult, type FilmSpec, type Issue,
} from "./prompt-types";
import { ENDINGS } from "./prompt-vocab";

const NO_TEXT = "No subtitles, no on-screen text.";

function soundClause(s: FilmSpec): string {
  if (s.sound.mode === "off") return "";
  const bits = [...(s.sound.ambience ?? []),
    ...(s.sound.effects ?? []).map((e) => `<${e}>`)];
  if (s.sound.music !== undefined) bits.push(`(${s.sound.music})`);
  return bits.length === 0 ? "" : `Sound: ${bits.join(", ")}.`;
}

function modeClauses(s: FilmSpec): Clause[] {
  const refs = bindAll(s.refs ?? []).map((t, i) => clause(t, 1,
    `reference ${i + 1}`));
  if (s.mode === "image") refs.push(clause("Keep the framing and "
    + "everything in the still unchanged; only motion and camera "
    + "change.", 2, "keep framing"));
  if (s.mode === "frames") refs.push(clause("Generate only the "
    + "motion between the two frames.", 2, "transition only"));
  if (s.mode === "edit" && s.edit !== undefined) refs.push(clause(
    `Edit scope: ${s.edit.scope}. Change: ${s.edit.change}. Keep `
    + "the framing and length of the source.", 1, "edit"));
  if (s.mode === "extend" && s.extend !== undefined) refs.push(clause(
    extendText(s), 1, "extend"));
  return refs;
}

function extendText(s: FilmSpec): string {
  const e = s.extend!;
  return e.direction === "forward"
    ? `The last frame of the source shows: ${e.state}. Continue from `
      + "it; the new first frame is that frame."
    : `The new part comes before the source. It must end on the `
      + `source's first frame, which shows: ${e.state}.`;
}

function shotClauses(s: FilmSpec, cs: Canon[]): Clause[] {
  const out: Clause[] = [];
  const n = s.shots.length;
  for (const [i, sh] of s.shots.entries()) {
    out.push(clause(shotText(sh, cs[i]!, i + 1, n), i === 0 ? 2 : 3,
      `shot ${i + 1}`));
    if (n > 1) out.push(clause(lockLine(sh, cs[i]!), 4,
      `lock ${i + 1}`));
  }
  return out;
}

function tail(s: FilmSpec): Clause[] {
  const keep = (s.keep ?? []).length === 0 ? "" : `Keep unchanged: ${
    s.keep!.join("; ")}.`;
  const res = (s.reserved ?? []).map((x) => `Do not yet show: ${x}.`);
  return [clause(keep, 2, "keep"), clause(ENDINGS[s.ending]!, 3,
    "ending", false), clause(soundClause(s), 5, "sound"),
  clause(s.style === undefined ? "" : `Look: ${s.style}.`, 6, "style"),
  ...res.map((t) => clause(t, 7, "reserved")),
  clause(NO_TEXT, 3, "no text", false)];
}

function fieldsOf(s: FilmSpec): Fields {
  const f: Fields = { mode: s.mode, aspect_ratio: s.aspect,
    generate_audio: s.sound.mode === "set" };
  if (s.mode !== "edit") f.duration = s.seconds;
  return f;
}

/** The Seedance 2.5 prompt for a clip, or the reasons it is refused. */
export function buildSeedance(spec: FilmSpec): BuildResult {
  const { w, r } = checkFilm(spec);
  const cs: Canon[] = [];
  for (const [i, sh] of spec.shots.entries()) {
    const c = checkShot(sh, i, w, r);
    if (c !== undefined) cs.push(c);
  }
  checkRefs("seedance", spec.mode, spec.refs ?? [], w, r);
  if (spec.mode === "extend" && spec.extend === undefined) {
    r.push(issue("extend", "extend mode needs `extend`"));
  }
  if (spec.mode === "edit" && spec.edit === undefined) {
    r.push(issue("edit", "edit mode needs `edit`"));
  }
  if (r.length > 0) return refuse(...r);
  const all = [...modeClauses(spec), ...shotClauses(spec, cs),
    ...tail(spec)];
  return finish("seedance", all, w, r, fieldsOf(spec));
}

export type { Issue };
