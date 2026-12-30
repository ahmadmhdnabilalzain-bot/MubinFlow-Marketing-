// Mirror of the main product's primitives file, limited to what the
// marketing module uses. Keep it identical there; do not extend it here.
import { z } from "zod";

/** A UUID. */
export const Id = z.uuid();
/** A calendar date, YYYY-MM-DD. */
export const IsoDate = z.iso.date();
/** A UTC instant in ISO 8601. */
export const Timestamp = z.iso.datetime();
/** AED on the wire: two decimals, never negative, never a float. */
export const Money = z.string().regex(/^\d{1,9}\.\d{2}$/);
/** The two languages the product speaks. */
export const Lang = z.enum(["en", "ar"]);
/** No control or bidi-override characters. */
export const SAFE_TEXT = new RegExp("^[^\\u0000-\\u001f\\u007f-\\u009f" +
  "\\u202a-\\u202e\\u2066-\\u2069]*$");
/** `SAFE_TEXT` for what a seat said: line breaks and tabs stay. */
export const SAID_TEXT = new RegExp("^[^\\u0000-\\u0008\\u000b\\u000c" +
  "\\u000e-\\u001f\\u007f-\\u009f\\u202a-\\u202e\\u2066-\\u2069]*$");
/** No writer is refused for length (LEDGER 4za): this only stops a
 * runaway text. */
/** The silence that counts as dead: a model call is taken up again after
 * it, and a talk nobody moved first comes back after it. */
export const MARKETING_QUIET_SECONDS = 600;

export const MARKETING_RUNAWAY_CHARS = 100_000;
/** Trimmed single-line text. `aim` is the length a writer aims for,
 * told in the field's metadata and never refused. A real maximum
 * uses `boundedText` (marketing-bounds). */
export function text(min: number, aim: number) {
  return z.string().trim().min(min).max(MARKETING_RUNAWAY_CHARS)
    .regex(SAFE_TEXT).meta({ aim });
}
/** `text` for what a seat said: line breaks and tabs stay. */
export function said(min: number, aim: number) {
  return z.string().trim().min(min).max(MARKETING_RUNAWAY_CHARS)
    .regex(SAID_TEXT).meta({ aim });
}
/** A list wrapper: `{ items: [...] }`. */
export function listOf<T extends z.ZodType>(item: T) {
  return z.object({ items: z.array(item) });
}
