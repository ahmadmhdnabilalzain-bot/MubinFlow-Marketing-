// The film grammar: a shot spec in, ordered clauses out, the same for
// every family. Order of the compression rule: references, the mode,
// each shot with its hold line, what must not change, the ending,
// sound, the look, what is reserved for a later clip, and last the
// ask for no words on screen. A dialect only fills in the wording.
import { clause, type Clause } from "./prompt-assemble";
import type { FilmDialect } from "./prompt-dialect-types";
import {
  checkFilm, checkShot, type Canon,
} from "./prompt-film-check";
import { finish } from "./prompt-finish";
import {
  constraintLine, holdLine, shotText,
} from "./prompt-grammar-shot";
import { bind, checkRefs } from "./prompt-refs";
import {
  issue, refuse, type BuildResult, type FilmSpec, type Issue, type Ref,
} from "./prompt-types";
import { ENDINGS } from "./prompt-vocab";

const ORDER = { image: 0, video: 1, audio: 2 } as const;

function refClauses(refs: Ref[], d: FilmDialect): Clause[] {
  const one = d.bind ?? bind;
  return refs.slice().sort((a, b) => ORDER[a.kind] - ORDER[b.kind])
    .map((x, i) => clause(one(x), 1, `reference ${i + 1}`));
}

/** Each shot's window in seconds: the spec's own, else an even split
 * (then `windows-even` warns, because the split is a guess). */
export function windows(spec: FilmSpec, d: FilmDialect, w: Issue[]):
[number, number][] {
  const n = spec.shots.length;
  const own = spec.shots.every((s) => s.seconds !== undefined);
  if (d.windows && !own && n > 1) w.push(issue("windows-even",
    "no seconds on the shots: the time is split evenly; set "
    + "`seconds` on each shot"));
  let t = 0;
  return spec.shots.map((s) => {
    const len = s.seconds ?? spec.seconds / n;
    t += len;
    return [t - len, t] as [number, number];
  });
}

function shotClauses(spec: FilmSpec, cs: Canon[], d: FilmDialect,
  win: [number, number][]): Clause[] {
  const out: Clause[] = [];
  const n = spec.shots.length;
  for (const [i, sh] of spec.shots.entries()) {
    out.push(clause(shotText(sh, cs[i]!, i + 1, n, d, win[i]!),
      i === 0 ? 2 : 3, `shot ${i + 1}`));
    if (d.lock || (sh.holds ?? []).length > 0) out.push(clause(
      holdLine(sh, cs[i]!, n > 1 && d.lock), 4, `lock ${i + 1}`));
    out.push(clause(constraintLine(sh), 3, `constraints ${i + 1}`));
  }
  return out;
}

function tail(spec: FilmSpec, d: FilmDialect): Clause[] {
  const keep = (spec.keep ?? []).length === 0 ? ""
    : `Keep unchanged: ${spec.keep!.join("; ")}.`;
  const res = (spec.reserved ?? []).map((x) => `Do not yet show: ${x}.`);
  const look = spec.style === undefined || d.styleLabel === undefined
    ? "" : `${d.styleLabel}: ${spec.style}.`;
  return [clause(keep, 2, "keep"),
    clause(ENDINGS[spec.ending]!, 3, "ending", false),
    clause(d.sound(spec), 5, "sound"), clause(look, 6, "style"),
    ...res.map((t) => clause(t, 7, "reserved")),
    clause(d.extra?.(spec) ?? "", 4, "dialect rule", false),
    clause(d.noText, 3, "no text", false)];
}

function checks(spec: FilmSpec, d: FilmDialect, w: Issue[], r: Issue[],
  cs: Canon[]): void {
  for (const [i, sh] of spec.shots.entries()) {
    const c = checkShot(sh, i, w, r);
    if (c !== undefined) cs.push(c);
  }
  checkRefs(spec.family, spec.mode, spec.refs ?? [], w, r);
  if (spec.mode === "extend" && spec.extend === undefined) {
    r.push(issue("extend", "extend mode needs `extend`"));
  }
  if (spec.mode === "edit" && spec.edit === undefined) {
    r.push(issue("edit", "edit mode needs `edit`"));
  }
  if (d.unverified) w.push(issue("family-unverified", `no maker guide `
    + `for ${spec.family} was read: this is the plain form; test it `
    + "on one asset first"));
}

/** The prompt for a clip in one family's dialect, or the refusals. */
export function buildFilm(d: FilmDialect, spec: FilmSpec): BuildResult {
  const { w, r } = checkFilm(spec);
  const cs: Canon[] = [];
  checks(spec, d, w, r, cs);
  if (r.length > 0) return refuse(...r);
  w.push(...(d.faults?.(spec, cs) ?? []));
  const win = windows(spec, d, w);
  const all = [...refClauses(spec.refs ?? [], d),
    ...(d.modes?.(spec) ?? []), ...shotClauses(spec, cs, d, win),
    ...tail(spec, d)];
  return finish(spec.family, all, w, r, d.fields(spec));
}
