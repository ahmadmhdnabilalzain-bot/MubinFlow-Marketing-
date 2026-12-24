// What a dialect is: only what differs between model families. The
// grammar (prompt-grammar-*.ts) decides what is said and in what
// order; a dialect decides the field names, the heads and marks, the
// reference syntax, what the family ignores and its known faults.
import type { Clause } from "./prompt-assemble";
import type { Canon } from "./prompt-film-check";
import type { Fields } from "./prompt-finish";
import type {
  FilmFamily, FilmSpec, Issue, PictureFamily, PictureKind,
  PictureSpec, Ref,
} from "./prompt-types";

export type FilmDialect = {
  kind: "film"; family: FilmFamily;
  /** What the maker's guide has not been read for: warn. */
  unverified: boolean;
  /** "Shot 2. ", "SHOT 2, 4 to 8 s: ": the head of one shot. */
  head: (n: number, total: number, win: [number, number]) => string;
  /** Whether the head writes time windows (else none are made up). */
  windows: boolean;
  /** Write "Cut to" before every shot after the first. */
  cutTo: boolean;
  /** A hold line after each shot of a multi-shot clip. */
  lock: boolean;
  /** Whether the light stays in the prompt or goes to a field. */
  lightInText: boolean;
  /** The label before the style, or none when a control carries it. */
  styleLabel: string | undefined;
  /** The line asking for no words on screen. */
  noText: string;
  sound: (s: FilmSpec) => string;
  /** Clauses only this family's modes need (frames, edit, extend). */
  modes?: (s: FilmSpec) => Clause[];
  /** One extra line for the whole clip, such as a cut rule. */
  extra?: (s: FilmSpec) => string;
  /** Reference binding, where the family's syntax differs. */
  bind?: (x: Ref) => string;
  /** Faults known for this family, as warnings. */
  faults?: (s: FilmSpec, cs: Canon[]) => Issue[];
  fields: (s: FilmSpec) => Fields;
};

export type PictureDialect = {
  kind: "picture"; family: PictureFamily;
  kinds: PictureKind[]; sep: string;
  clauses: (s: PictureSpec) => Clause[];
  fields: (s: PictureSpec) => Fields;
  /** What this family alone refuses. */
  check?: (s: PictureSpec) => Issue[];
};

export type Dialect = FilmDialect | PictureDialect;
