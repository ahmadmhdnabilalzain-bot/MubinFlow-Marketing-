// Everything BC-E adds, in one place: the prompt builders, the lint,
// and the speech timing and captions. The package index re-exports it
// with one line: `export * from "./prompt-index";`.
export { buildPrompt } from "./prompt-build";
export { buildFilm } from "./prompt-grammar-film";
export { buildPictureWith } from "./prompt-grammar-picture";
export { DIALECTS, KINDS as PICTURE_KINDS } from "./prompt-dialects";
export type {
  Dialect, FilmDialect, PictureDialect,
} from "./prompt-dialect-types";
export { lintPrompt } from "./prompt-lint";
export { LIMITS as PROMPT_LIMITS } from "./prompt-limits";
export { canon as promptWord, known as promptWords } from "./prompt-vocab";
export { loadScore } from "./prompt-film-check";
export type {
  Built, BuildResult, Ending, Family, FilmFamily, FilmMode, FilmSpec,
  Issue, PictureFamily, PictureKind, PictureSpec, PromptSpec, Ref,
  RefRole, Refused, Shot, Sound,
} from "./prompt-types";
export {
  PACE, calibrate, numberWords, speechSeconds, splitPauses,
  spokenWords, wordBudget,
} from "./speech-timing";
export { fitScript, syncScenes, totalSeconds } from "./speech-fit";
export type { Fit, Scene, Synced } from "./speech-fit";
export {
  activeWord, checkReading, spreadWords, toCues, toSrt, toVtt,
} from "./captions";
export type { Cue, CueOptions, TimedWord } from "./captions";
export { reverse, completeShot } from "./prompt-reverse";
export { parseShotLine } from "./prompt-reverse-line";
export type {
  Breakdown, BreakdownShot, FilmBreakdown, PictureBreakdown, Reverse,
  ShotDraft,
} from "./prompt-reverse-types";
