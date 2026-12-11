// The checks every film prompt passes before it is written: modes the
// family does, clip length, ratio, references, one move per shot, and
// the load score. A refusal stops the build; a warning travels with it.
import { LIMITS, secondsOk, secondsText } from "./prompt-limits";
import {
  FACE_RISK, SPACE_MOVES, TIGHT, canon, known, type VocabKind,
} from "./prompt-vocab";
import {
  issue, FILM_SPEC_VERSION, type FilmFamily, type FilmMode,
  type FilmSpec, type Issue, type Shot,
} from "./prompt-types";

/** Modes each family is built for (catalogue, 2026-12-10). */
export const MODES: Record<FilmFamily, FilmMode[]> = {
  seedance: ["text", "image", "frames", "references", "edit", "extend"],
  kling: ["text", "image", "references", "edit"],
  veo: ["text", "image"],
  wan: ["text", "image", "references"],
  "happy-wan": ["text", "image", "references", "edit", "extend"],
  "cinema-studio": ["text", "references", "edit", "extend"],
  "minimax": ["text", "image", "frames", "references"],
};

/** Families that take several shots in one clip (maker guides and
 * the samples' shot lists). The rest take one shot per clip. Kling
 * 3.0 and Wan document it; no multi-shot form is documented for
 * MiniMax H3 (read 2026-12-11). */
export const MULTI_SHOT = new Set<FilmFamily>(["seedance",
  "happy-wan", "cinema-studio", "kling", "wan"]);

export type Canon = {
  size: string; angle?: string | undefined; move: string;
  speed?: string | undefined;
  light?: string | undefined;
};

function word(k: VocabKind, v: string | undefined, where: string,
  out: Issue[]): string | undefined {
  if (v === undefined) return undefined;
  const c = canon(k, v);
  if (c === undefined) out.push(issue("unknown-term",
    `"${v}" is not a ${k} word; use one of: ${known(k).join(", ")}`,
    where));
  return c;
}

/** One shot's camera words, in the canonical form, with the checks. */
export function checkShot(s: Shot, i: number, w: Issue[], r: Issue[]):
Canon | undefined {
  const at = `shots[${i}]`;
  const size = word("size", s.size, `${at}.size`, r);
  const angle = word("angle", s.angle, `${at}.angle`, r);
  const move = word("move", s.move, `${at}.move`, r);
  const speed = word("speed", s.speed, `${at}.speed`, r);
  if (size === undefined) return undefined;
  const m = move ?? "locked-off";
  if (move === undefined) w.push(issue("move-defaulted",
    "no move named: locked-off is written", at));
  moveRules(m, size, s, at, w, r);
  if (speed === "fast") w.push(issue("fast-move",
    "fast moves smear in every family: make speed in the edit", at));
  const light = s.light === undefined ? undefined
    : canon("light", s.light) ?? s.light;
  return { size, angle, move: m, speed, light };
}

function moveRules(m: string, size: string, s: Shot, at: string,
  w: Issue[], r: Issue[]): void {
  if (m === "orbit" && s.degrees !== undefined && s.degrees > 120) {
    r.push(issue("orbit-too-far", "an orbit past 120 degrees shows a "
      + "back no reference holds: stop at 120", at));
  }
  if (m === "orbit" && s.degrees === undefined) w.push(issue(
    "orbit-degrees", "say how far the orbit goes (90 to 120)", at));
  if (FACE_RISK.has(m) && TIGHT.has(size)) w.push(issue("face-risk",
    `${m} on a ${size} wobbles faces and hands: lock the frame`, at));
  if (SPACE_MOVES.has(m) && TIGHT.has(size)) w.push(issue("tight-space",
    `${m} needs open space; it does not fit a ${size}`, at));
}

/** Seconds per load point: seconds over beats plus extra load. A
 * reaction or insert is half a beat; load is each subject past the
 * first and each spoken line. Our reading of the density rule. */
export function loadScore(shots: Shot[], seconds: number): number {
  const beats = shots.reduce((n, s) => n + (s.half ? 0.5 : 1), 0);
  const subjects = new Set(shots.map((s) => s.subject)).size;
  const lines = shots.reduce((n, s) => n + (s.lines?.length ?? 0), 0);
  return seconds / (beats + Math.max(0, subjects - 1) + lines);
}

function shape(spec: FilmSpec, r: Issue[]): void {
  const f = LIMITS[spec.family];
  if (!MODES[spec.family].includes(spec.mode)) r.push(issue("mode",
    `${spec.family} is not built for mode ${spec.mode}`));
  if (spec.mode !== "edit" && !secondsOk(spec.family, spec.seconds)) {
    r.push(issue("seconds", `${spec.family} offers ${secondsText(
      spec.family)} seconds; got ${spec.seconds}`));
  }
  if (f.aspects !== undefined && !f.aspects.includes(spec.aspect)) {
    r.push(issue("aspect", `${spec.family} takes ${f.aspects.join(
      " and ")} only; got ${spec.aspect}`));
  }
  const n = spec.shots.length;
  if (spec.mode === "edit" && n > 0) r.push(issue("edit-shots",
    "an edit names its change in `edit`, not in shots"));
  if (spec.mode !== "edit" && n === 0) r.push(issue("no-shots",
    "a clip needs at least one shot"));
  if (!MULTI_SHOT.has(spec.family) && n > 1) r.push(issue("one-shot",
    `${spec.family}: one shot per clip; make each shot its own clip`));
}

function scoreCheck(spec: FilmSpec, w: Issue[], r: Issue[]): void {
  if (spec.shots.length === 0 || spec.mode === "edit") return;
  const s = loadScore(spec.shots, spec.seconds);
  if (s < 2) r.push(issue("overloaded", `${s.toFixed(1)} seconds `
    + "per load point: too much for the time; split the clip"));
  else if (s < 3) w.push(issue("stretch",
    `${s.toFixed(1)} seconds per load point: at the edge; test first`));
}

/** The checks that do not look at one shot or at references. */
export function checkFilm(spec: FilmSpec): { w: Issue[]; r: Issue[] } {
  const w: Issue[] = [];
  const r: Issue[] = [];
  if ((spec.version as unknown) !== FILM_SPEC_VERSION) {
    r.push(issue("unknown-version", `film spec version ${String(
      spec.version)} is not known: this build reads version `
      + `${FILM_SPEC_VERSION}`, "version"));
    return { w, r };
  }
  shape(spec, r);
  scoreCheck(spec, w, r);
  for (const [i, s] of spec.shots.entries()) {
    for (const l of s.lines ?? []) {
      if (l.text.trim().split(/\s+/).length > 18) w.push(issue(
        "long-line", "a spoken line over 18 words garbles: split it",
        `shots[${i}]`));
    }
  }
  return { w, r };
}
