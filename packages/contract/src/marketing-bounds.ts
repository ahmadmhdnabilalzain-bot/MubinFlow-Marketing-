// The maxima that are real: something breaks past them (LEDGER 4za).
// Everything else a writer is asked for is an aim, told and never
// refused. A new maximum names its reason here or in a `bound:` note.
import { z } from "zod";
import { SAFE_TEXT } from "./primitives";

/** Why a maximum is real. `id`: a key or code another record is found
 * by. `path`: used in a file path. `url`: an address used as a key.
 * `standard` and `platform`: an outside maximum. `security`: untrusted
 * or secret input. `rule`: an owner rule in LEDGER.md. `guard`: stops
 * a hang or runaway, never ordinary work. */
export type MarketingBound = "id" | "path" | "url" | "standard"
  | "platform" | "security" | "rule" | "guard";

/** Trimmed single-line text with a real maximum. */
export function boundedText(min: number, max: number, why: MarketingBound) {
  return z.string().trim().min(min).max(max).regex(SAFE_TEXT)
    .meta({ bound: why });
}

/** A file name or path: the file system's limit for one name. */
export const MARKETING_PATH_CHARS = 255;
/** A web address: the longest the sitemap protocol allows. */
export const MARKETING_URL_CHARS = 2048;
/** A list from outside that code walks: stops a runaway only. */
export const MARKETING_RUNAWAY_ITEMS = 10_000;
