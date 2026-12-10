// What a rule-table request, a mode's limits and a refusal hold. Facts
// come from the Higgsfield cookbook parts 1 to 4 under
// skills/generation-specialist/frameworks/, read on 2026-12-10.

/** The media a request attaches, counted by role. */
export type RulesMedia = {
  images?: number; videos?: number; audios?: number;
  start?: boolean; end?: boolean;
  /** Ratio of each frame, where known ("16:9"). */
  startRatio?: string; endRatio?: string;
};

/** The settings a request sets. A field left out is not sent. */
export type RulesFields = {
  duration?: number; ratio?: string; resolution?: string;
  audio?: boolean; extensionMode?: string; texturing?: boolean;
  sourceSeconds?: number;
};

/** A request, as it would go to a model, checked before any spend. */
export type RulesRequest = {
  model: string; mode: string; media?: RulesMedia; fields?: RulesFields;
};

/** Things a request can hold, for a pair that must not meet. */
export type Slot = "frames" | "images" | "audios" | "audio-flag";

/** The limits of one mode of one model. A key absent is not limited. */
export type ModeRule = {
  /** Most images, videos and audio files; 0 means none at all. */
  images?: number; videos?: number; audios?: number;
  /** Most images counting the start and end frames together. */
  imagesWithFrames?: number;
  frames?: "none" | "start-only" | "both";
  duration?: { min: number; max: number; only?: readonly number[] };
  ratios?: readonly string[]; resolutions?: readonly string[];
  /** Fields the mode ignores or locks: setting one is refused. */
  locked?: readonly ("duration" | "ratio")[];
  /** Fields the mode needs, and fields only this mode takes. */
  needs?: readonly "extensionMode"[];
  /** Pairs that must not be sent together. */
  never?: readonly (readonly [Slot, Slot])[];
  /** Longest source film an edit or extension takes, in seconds. */
  sourceMax?: number;
  source: string;
};

/** One model: its modes, each with its limits. */
export type ModelRules = {
  id: string; modes: Readonly<Record<string, ModeRule>>;
};

/** A refusal: which rule broke, in words, and where the rule is from. */
export type RuleBreak = { rule: string; said: string; source: string };

export type RulesVerdict =
  | { ok: true; checked: number }
  | { ok: false; breaks: RuleBreak[] };
