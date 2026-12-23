// The quotes a template wears before a client gives theirs are made up.
// Whatever the page is used for, each one says so on the page itself:
// a sample testimonial is never shown as a real one.
import { MARKETING_SAMPLES } from "./copy";
import { esc } from "./html";
import type { MarketingLang } from "./types";

const bare = (s: string): string =>
  s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

const SAMPLE = new Set(Object.values(MARKETING_SAMPLES).flatMap((byLang) =>
  Object.values(byLang).flatMap((c) => c.quotes.map((q) => bare(q.text)))));

export const isSampleQuote = (text: string): boolean =>
  SAMPLE.has(bare(text));

export const SAMPLE_LABEL = { en: "Sample text, not a real review",
  ar: "نص تجريبي، وليس رأي عميل حقيقي" };

/** What stands above a quote: a sample says what it is; a client's own
 * shows stars only for a rating the client gave. */
export function quoteMark(q: { rating?: number }, sample: boolean,
  lang: MarketingLang): string {
  if (sample) {
    return `<span class="mt-muted mt-sample">${esc(SAMPLE_LABEL[lang])}`
      + "</span>";
  }
  const n = q.rating;
  if (n === undefined) return "";
  if (!Number.isInteger(n) || n < 1 || n > 5) {
    throw new Error(`a rating is a whole number from 1 to 5, got ${n}`);
  }
  return `<span class="mt-stars" aria-label="${n} / 5">`
    + `${"\u2605".repeat(n)}</span>`;
}
