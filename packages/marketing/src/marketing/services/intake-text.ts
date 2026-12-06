// Text from a file, made safe to store as data: control characters
// out, the digits of card numbers out (the words around them stay),
// cut to size. The verdict on a licence is never made on this text.
import {
  marketingCardNumberSpans, marketingLooksLikeCardNumber,
  type MarketingCardSpan,
} from "@payroll/contract";

/** What stands where a card number was. */
export const MARKETING_INTAKE_CARD_MARK = "[card number removed]";

/** Text ready to store, and what was done to it. `refuse` is true
 * when nothing but a card number was there, or one is still readable. */
export type MarketingIntakeText = {
  text: string; leftOut: number; cut: boolean; refuse: boolean;
};

const CONTROL = new RegExp("[\\u0000-\\u0008\\u000b-\\u001f"
  + "\\u007f-\\u009f\\u202a-\\u202e\\u2066-\\u2069]", "g");

/** The text with each span replaced by `mark`. */
function removeSpans(text: string, spans: MarketingCardSpan[],
  mark: string): string {
  let out = text;
  for (const sp of [...spans].sort((a, b) => b.start - a.start)) {
    out = out.slice(0, sp.start) + mark + out.slice(sp.end);
  }
  return out;
}

/** The text with line breaks kept and control characters out. */
export const marketingIntakeClean = (raw: string): string =>
  raw.replace(/\r/g, "").replace(CONTROL, " ");

/** Cuts to at most `max` characters, never inside a surrogate pair. */
function cutTo(s: string, max: number): string {
  if (s.length <= max) return s;
  const code = s.charCodeAt(max - 1);
  return s.slice(0, code >= 0xd800 && code <= 0xdbff ? max - 1 : max)
    .trim();
}

/** Cleans the whole text, takes out the digits of card numbers, and
 * cuts what is left to `max` characters. */
export function marketingIntakeText(raw: string, max: number):
MarketingIntakeText {
  const clean = marketingIntakeClean(raw);
  const spans = marketingCardNumberSpans(clean, { mode: "document" });
  const kept = removeSpans(clean, spans,
    MARKETING_INTAKE_CARD_MARK).split("\n").map((l) => l.trim())
    .filter((l) => l !== "").join("\n");
  const words = kept.split(MARKETING_INTAKE_CARD_MARK).join("");
  const still = marketingLooksLikeCardNumber(kept);
  const text = cutTo(kept, max);
  return { text, leftOut: spans.length, cut: text.length < kept.length,
    refuse: still || (spans.length > 0 && !/[\p{L}\p{N}]/u.test(words)) };
}

/** The activities of a licence: its lines and its semicolon parts. */
export function marketingIntakeActivities(text: string): string[] {
  return text.split(/[\n;؛|]/).map((a) => a.trim())
    .filter((a) => a !== "");
}
