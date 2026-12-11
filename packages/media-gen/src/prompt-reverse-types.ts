// What reverse engineering takes and gives. A breakdown holds the
// fields the sample files record (time range, framing, angle, camera,
// action, light, what held, sound; for pictures: frame, light, colour,
// subject held, text, detail). The result is a draft of the model-free
// spec, with the fields only a person can supply named, never guessed.
import type { Issue, PictureSpec, Shot } from "./prompt-types";

export type BreakdownShot = {
  /** Seconds from the start of the piece. */
  from: number; to: number;
  framing?: string; angle?: string; camera?: string; action?: string;
  light?: string; held?: string; sound?: string;
};

export type FilmBreakdown = {
  kind: "film"; shots: BreakdownShot[];
  /** Pieces that record a whole-piece sound line. */
  sound?: string;
};

export type PictureBreakdown = {
  kind: "picture"; frame?: string; light?: string; colour?: string;
  held?: string; text?: string; detail?: string;
};

export type Breakdown = FilmBreakdown | PictureBreakdown;

/** One shot read back: what the breakdown told, and what it did not. */
export type ShotDraft = {
  shot: Partial<Shot>;
  /** Needed to build and not in the breakdown: the writer supplies. */
  missing: string[];
  /** Worth supplying, because the idea depends on it. */
  advised: string[];
  /** The breakdown's own words for the camera, kept as evidence. */
  evidence: string[];
};

export type FilmReverse = {
  ok: true; kind: "film"; seconds: number; drafts: ShotDraft[];
  unknowns: Issue[]; sound: string[];
};
export type PictureReverse = {
  ok: true; kind: "picture"; draft: Partial<PictureSpec>;
  missing: string[]; unknowns: Issue[];
};
export type ReverseRefused = { ok: false; refusals: Issue[] };
export type Reverse = FilmReverse | PictureReverse | ReverseRefused;
