// What the prompt builders take and give. A shot spec is data; the
// builder turns it into one model family's prompt, or refuses it with
// the reason. Nothing here calls a model or holds a price.

/** Film models whose prompts we build. */
export type FilmFamily =
  | "seedance" | "kling" | "veo" | "wan" | "happy-wan"
  | "cinema-studio" | "minimax";
/** Picture models whose prompts we build. */
export type PictureFamily = "gpt-image" | "nano-banana" | "seedream";
export type Family = FilmFamily | PictureFamily;

/** How the clip is made: from words, a still, two stills, references,
 * a source film to edit, or a source film to extend. */
export type FilmMode =
  "text" | "image" | "frames" | "references" | "edit" | "extend";

/** What a reference is for. One role each. */
export type RefRole =
  | "appearance" | "place" | "style" | "motion" | "voice"
  | "first-frame" | "last-frame" | "source";

/** One reference. `tag` is kept exactly as the host gives it. */
export type Ref = {
  tag: string; kind: "image" | "video" | "audio"; role: RefRole;
  /** What to take from it, in words ("the tin's shape and label"). */
  use: string;
  /** What not to take; a default for the role if unset. */
  ignore?: string;
};

/** What happens to the clip next, so its last beat is written to fit. */
export type Ending =
  "resolve" | "extension-anchor" | "loop-seam" | "hero-hold"
  | "edit-point" | "reveal";

/** One shot inside a clip. Camera words are checked against the
 * vocabulary; an unknown word is refused, never passed on. */
export type Shot = {
  size: string; angle?: string; move?: string; speed?: string;
  /** Who or what is in frame, with the stable tags to repeat. */
  subject: string; action: string; place?: string; light?: string;
  /** A reaction or insert counts half a beat in the load score. */
  half?: boolean;
  /** Degrees, for an orbit. */
  degrees?: number;
  /** Spoken lines in this shot. */
  lines?: { speaker: string; text: string }[];
  /** Why the action happens; written "because ...". */
  cause?: string;
  /** The state of the last frame of this shot. */
  endState?: string;
  /** The lens, in words: "35 mm". */
  lens?: string;
  /** What must hold true about the subject through the shot. */
  holds?: string[];
  /** Where the camera starts and where it ends, in what it shows. */
  from?: string; to?: string;
  /** Brand, text, culture and rights limits for this shot. */
  constraints?: string[];
  /** Seconds this shot takes, for families that write windows. */
  seconds?: number;
};

/** Sound for the clip. `off` sets the audio field off and writes no
 * sound line: a bed is laid in the edit. */
export type Sound = {
  mode: "set" | "off"; ambience?: string[]; effects?: string[];
  music?: string;
};

/** The film spec version this build reads. */
export const FILM_SPEC_VERSION = 1;

export type FilmSpec = {
  /** Spec version: a literal, starting at 1. */
  version: 1;
  family: FilmFamily; mode: FilmMode; aspect: string; seconds: number;
  shots: Shot[]; refs?: Ref[]; ending: Ending; sound: Sound;
  /** Visual style in plain words: medium, texture, palette. */
  style?: string;
  /** Things that must not change (fragile anchors). */
  keep?: string[];
  /** Beats that belong to a later clip: written as "do not yet". */
  reserved?: string[];
  /** Extend only: which way, and the state to continue from. */
  extend?: { direction: "forward" | "backward"; state: string };
  /** Edit only: what to change, and what to keep. */
  edit?: { scope: string; change: string };
  /** A spoken-word language, for the report only. */
  language?: string;
};

export type PictureKind =
  | "photo" | "product" | "illustration" | "character-sheet" | "edit"
  | "logo" | "background" | "person";

export type PictureSpec = {
  family: PictureFamily; kind: PictureKind; aspect: string;
  /** What the picture is for: "a vertical advertisement". */
  use: string; scene: string; subject: string; details?: string;
  light?: string; framing?: string; style?: string;
  refs?: Ref[]; keep?: string[];
  /** Edits: the one change asked for. */
  change?: string;
  /** A zone left clean for words laid on later by the renderer. */
  clean?: { where: string; colour: string };
  /** Words wanted in the picture: always refused. */
  words?: string;
  background?: "auto" | "opaque" | "transparent";
};

export type PromptSpec = FilmSpec | PictureSpec;

export type Issue = {
  code: string; message: string; where?: string;
};

/** What a build returns. `fields` are request fields (ratio, length,
 * audio), never words in the prompt. */
export type Built = {
  ok: true; family: Family; prompt: string; words: number;
  chars: number; fields: Record<string, string | number | boolean>;
  warnings: Issue[]; dropped: string[];
};
export type Refused = { ok: false; refusals: Issue[] };
export type BuildResult = Built | Refused;

export const refuse = (...refusals: Issue[]): Refused =>
  ({ ok: false, refusals });
export const issue = (code: string, message: string, where?: string):
Issue => (where === undefined ? { code, message }
  : { code, message, where });
