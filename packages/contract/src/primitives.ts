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
/** Trimmed single-line text of bounded length. */
export function text(min: number, max: number) {
  return z.string().trim().min(min).max(max).regex(SAFE_TEXT);
}
/** A list wrapper: `{ items: [...] }`. */
export function listOf<T extends z.ZodType>(item: T) {
  return z.object({ items: z.array(item) });
}
