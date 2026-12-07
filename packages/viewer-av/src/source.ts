// The provider's facts, as data. Read on 2026-12-06 from Google's own
// pages (nothing here is guessed; "not found" means the page did not
// say):
//   https://ai.google.dev/gemini-api/docs/video-understanding
//   https://ai.google.dev/gemini-api/docs/files
//   https://ai.google.dev/gemini-api/docs/pricing
// Said: film is read by picture and sound together (frames at 1 FPS
// by default, audio at 1 Kbps single channel, a time every second);
// about 100 tokens a second at low media resolution, about 300 at
// high; a request under 20 MB in all may carry the film inline, a
// larger one goes through the Files API (2 GB a file on the page's
// own figure, kept 48 hours, deleted on request); YouTube addresses
// of public films are accepted (a preview feature); the paid tier's
// content is "not used to improve our products", the free tier's is.
// Not found: the usage fields of an answer; a system-instruction
// field of this interface; a way to force JSON; the terms page (it
// needs a script); any statement on where in the world a film is
// processed; the longest film at high resolution on models other
// than those with a 1M context. Each of these is handled by
// refusing or by the stricter course, never by a guess.
export const SOURCE_ADDRESSES = [
  "https://ai.google.dev/gemini-api/docs/video-understanding",
  "https://ai.google.dev/gemini-api/docs/files",
  "https://ai.google.dev/gemini-api/docs/pricing",
] as const;
export const SOURCE_READ_ON = "2026-12-06";
export const API_BASE = "https://generativelanguage.googleapis.com";

/** Inline when the whole request is under 20 MB; the page's own
 * command-line note keeps raw data at about 14 MB for base64. */
export const INLINE_MAX_BYTES = 14 * 1024 * 1024;
/** The page's per-file limit of the Files API. */
export const FILE_MAX_BYTES = 2 * 1024 * 1024 * 1024;
/** Films this long or longer are refused (3 hours at low resolution
 * for models with 1M context, the page's figure). */
export const MAX_FILM_MS = 3 * 60 * 60 * 1000;
/** Tokens a second at low media resolution (page figure). */
export const TOKENS_PER_SECOND = 100;

/** A price row: US dollars per million tokens, from the pricing page
 * on `readOn`, paid tier, standard. */
export type PriceRow = { model: string; inUsdPerM: number;
  outUsdPerM: number; readOn: string; note: string };

export const PRICES: readonly PriceRow[] = [
  { model: "gemini-4-hydrogen", inUsdPerM: 1.5, outUsdPerM: 7.5,
    readOn: SOURCE_READ_ON, note: "output includes thinking tokens" },
  { model: "gemini-4-carbon", inUsdPerM: 4, outUsdPerM: 20,
    readOn: SOURCE_READ_ON, note: "output includes thinking tokens" },
];

/** The model used when the host names none. A setting (4ar): the
 * choice is made by test on our own films, not by this default. */
export const DEFAULT_MODEL = "gemini-4-hydrogen";
