// Habits that no single phrase shows: counts over the whole text.
// Rules: skills/taste/slop-english.md (rhythm by rule) and
// slop-arabic.md (over-vowelling, "ان" and "لقد" openers), read
// 2026-12-10. Each returns findings with a reason and a fix.
import { marketingCarriesArabic } from "./arabic-normalise";

/** A structural finding; the place is the span that shows the habit. */
export type MarketingTasteHabit = {
  id: string; lang: "en" | "ar"; weight: "strong" | "weak";
  start: number; end: number; reason: string; fix: string };

const SENTENCE = /[^.!?؟۔\n]+[.!?؟۔]?/gu;
const MARKS = /[ً-ْٰ]/gu;
const ARABIC_LETTER = /[ء-يٮ-ۓ]/gu;
const DASHES = /—| – | -- /gu;
const EXCLAIM = /[!!]/gu;

function sentences(text: string) {
  return [...text.matchAll(SENTENCE)].map((m) => ({
    s: m[0].trim(), start: m.index! + m[0].indexOf(m[0].trim()) }))
    .filter((x) => x.s.length > 0);
}

function openers(text: string, lang: "en" | "ar"): MarketingTasteHabit[] {
  const list = sentences(text).filter((x) => marketingCarriesArabic(x.s)
    === (lang === "ar"));
  const key = (s: string) => lang === "ar"
    ? (/^(?:إن|لقد)(?![\p{L}])/u.exec(s)?.[0] ?? "")
    : (/^[A-Za-z']+/.exec(s)?.[0] ?? "").toLowerCase();
  const out: MarketingTasteHabit[] = [];
  for (let i = 0; i + 2 < list.length; i++) {
    const k = key(list[i]!.s);
    if (k === "" || k !== key(list[i + 1]!.s) ||
        k !== key(list[i + 2]!.s)) continue;
    const last = list[i + 2]!;
    out.push({ id: lang === "ar" ? "ar-same-opener" : "en-same-opener",
      lang, weight: "strong", start: list[i]!.start,
      end: last.start + last.s.length,
      reason: "Three sentences in a row open with the same word.",
      fix: "Vary the subject of the sentence." });
    i += 2;
  }
  return out;
}

function dashes(text: string): MarketingTasteHabit[] {
  const hits = [...text.matchAll(DASHES)];
  const limit = Math.max(1, Math.floor(text.length / 1800));
  if (hits.length <= limit) return [];
  const [a, b] = [hits[limit]!, hits[hits.length - 1]!];
  return [{ id: "en-dash-joint", lang: "en", weight: "strong",
    start: a.index!, end: b.index! + b[0].length,
    reason: "Dashes used as the universal joint (more than one a page).",
    fix: "Use a full stop or a plain \"and\"." }];
}

function vowels(text: string): MarketingTasteHabit[] {
  const letters = text.match(ARABIC_LETTER)?.length ?? 0;
  const marks = text.match(MARKS)?.length ?? 0;
  if (letters < 20 || marks / letters < 0.5) return [];
  return [{ id: "ar-over-vowelled", lang: "ar", weight: "strong",
    start: 0, end: text.length,
    reason: "Vowel marks on most words of running copy.",
    fix: "No marks except where a word is ambiguous or a child reads." }];
}

function shouting(text: string): MarketingTasteHabit[] {
  const hits = [...text.matchAll(EXCLAIM)];
  if (hits.length < 4) return [];
  return [{ id: "any-exclamations", lang: marketingCarriesArabic(text)
    ? "ar" : "en", weight: "weak", start: hits[0]!.index!,
    end: hits[hits.length - 1]!.index! + 1,
    reason: "Exclamation marks stand for feeling.",
    fix: "Earn the feeling in the words." }];
}

/** Every structural habit found in the text. */
export function marketingTasteHabits(text: string): MarketingTasteHabit[] {
  return [...openers(text, "en"), ...openers(text, "ar"), ...dashes(text),
    ...vowels(text), ...shouting(text)];
}
