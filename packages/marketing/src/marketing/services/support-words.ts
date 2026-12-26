// The one form of a support reply between seats, "English, then a line
// `Arabic:` and the Arabic": the client is sent both, so the passing
// seat reads both.
import { createHash } from "node:crypto";
import { marketingEmptyWords } from "@payroll/contract";
import { marketingSupportLine as line } from "./support-asked";
import { marketingManagementLine } from "./support-line";

export type MarketingSupportWords = { en: string; ar: string };

const MARK = "\nArabic: ";
/** A reply says something in each language: marks alone are no words. */
export const marketingSupportBlank = (w: MarketingSupportWords) =>
  marketingEmptyWords(w.en) || marketingEmptyWords(w.ar);
const ARABIC = /[\u0600-\u06FF]/;

export const marketingSupportSay = (w: MarketingSupportWords) =>
  `${line(w.en)}${MARK}${line(w.ar)}`;

/** The two parts of a reply in that form, or null where it is not one. */
export function marketingSupportRead(text: string):
  MarketingSupportWords | null {
  const [en, ar, ...more] = text.split(/\r?\n\s*Arabic:/);
  if (ar === undefined || more.length > 0) return null;
  const w = { en: line(en!), ar: line(ar) };
  return !marketingSupportBlank(w) && ARABIC.test(w.ar) ? w : null;
}

export const marketingSupportHash = (w: MarketingSupportWords) =>
  createHash("sha256").update(JSON.stringify([w.en, w.ar])).digest("hex");

/** A reply that replaces one carrying the line about management carries
 * it too, added before anyone reads it. */
export function marketingSupportOwnerLine(w: MarketingSupportWords,
  days: number): MarketingSupportWords {
  const ml = marketingManagementLine(days);
  const add = (s: string, l: string) => s.includes(l) ? s : `${s} ${l}`;
  return { en: add(w.en, ml.en), ar: add(w.ar, ml.ar) };
}

/** The part of a reply record that lets its words go out: these words,
 * their hash, and who passed them. */
export const marketingSupportPassedBy = (w: MarketingSupportWords,
  lang: "en" | "ar", by: string, decision?: string) => ({ lang, en: w.en,
  ar: w.ar, hash: marketingSupportHash(w), by,
  ...decision ? { decision } : {} });

export const MARKETING_SUPPORT_FORM = "Write it as the client gets it: "
  + "the English words, then a new line `Arabic:` and the same in Arabic.";

/** The answer as the talk keeps it; null where a support answer is not
 * a whole reply. The line about management stays where it stood. */
export function marketingSupportDoor(t: { channel?: string | undefined;
  turns: readonly { kind: string; text: string }[] }, answer: string):
  string | null {
  if (t.channel !== "support") return answer;
  const w = marketingSupportRead(answer);
  if (!w) return null;
  const first = t.turns.find((x) => x.kind === "answer")?.text ?? "";
  const days = [1, 2, 3, 4, 5].find((n) =>
    first.includes(marketingManagementLine(n).en));
  return marketingSupportSay(days
    ? marketingSupportOwnerLine(w, days) : w);
}
