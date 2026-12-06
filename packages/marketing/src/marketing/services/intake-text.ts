// Text from a file, made safe to store as data: control characters
// out, card numbers out (the passage, never a part of it), cut to size.
import { marketingLooksLikeCardNumber } from "@payroll/contract";

/** Text ready to store, and what was done to it. */
export type MarketingIntakeText = {
  text: string; leftOut: number; cut: boolean;
};

const CONTROL = new RegExp("[\\u0000-\\u0008\\u000b-\\u001f"
  + "\\u007f-\\u009f\\u202a-\\u202e\\u2066-\\u2069]", "g");

/** Sentence- and line-sized passages of a text. */
function passages(raw: string): string[] {
  return raw.replace(/\r/g, "").replace(CONTROL, " ").split("\n")
    .flatMap((l) => l.split(/(?<=[.!?؟۔;؛])\s+/))
    .map((p) => p.trim()).filter((p) => p !== "");
}

/** Which passages hold a card number, alone or with a neighbour. */
function flagged(ps: string[]): boolean[] {
  const bad = ps.map((p) => marketingLooksLikeCardNumber(p));
  for (let i = 0; i + 1 < ps.length; i++) {
    if (!bad[i] && !bad[i + 1]
      && marketingLooksLikeCardNumber(`${ps[i]} ${ps[i + 1]}`)) {
      bad[i] = true; bad[i + 1] = true;
    }
  }
  return bad;
}

/** Cuts to at most `max` characters, never inside a surrogate pair. */
function cutTo(s: string, max: number): string {
  if (s.length <= max) return s;
  const code = s.charCodeAt(max - 1);
  return s.slice(0, code >= 0xd800 && code <= 0xdbff ? max - 1 : max)
    .trim();
}

/** Cleans extracted text, leaves out passages that could be a card
 * number, and cuts what is left to `max` characters. */
export function marketingIntakeText(raw: string, max: number):
MarketingIntakeText {
  const ps = passages(raw);
  const bad = flagged(ps);
  const kept = ps.filter((_, i) => !bad[i]).join("\n");
  const text = cutTo(kept, max);
  return { text, leftOut: bad.filter(Boolean).length,
    cut: text.length < kept.length };
}

/** The activities of a licence: its lines and its semicolon parts. */
export function marketingIntakeActivities(text: string): string[] {
  return text.split(/[\n;؛|]/).map((a) => a.trim())
    .filter((a) => a !== "");
}
