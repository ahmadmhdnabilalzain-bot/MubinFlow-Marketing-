// The quotes a template wears before a client gives theirs are made up.
// Whatever the page is used for, each one says so on the page itself:
// a sample testimonial is never shown as a real one.
import { MARKETING_SAMPLES } from "./copy";

const bare = (s: string): string =>
  s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

const SAMPLE = new Set(Object.values(MARKETING_SAMPLES).flatMap((byLang) =>
  Object.values(byLang).flatMap((c) => c.quotes.map((q) => bare(q.text)))));

export const isSampleQuote = (text: string): boolean =>
  SAMPLE.has(bare(text));

export const SAMPLE_LABEL = { en: "Sample text, not a real review",
  ar: "نص تجريبي، وليس رأي عميل حقيقي" };
