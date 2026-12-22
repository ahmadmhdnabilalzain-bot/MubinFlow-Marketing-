// The engine's own checks, run first (LEDGER 4me): the written-text
// rules (`marketingCheckArabicText`: numerals, direction hazards, term
// spelling, absolute claims) and a bilingual check of each Arabic line
// against its English source: placeholders, figures and acronyms must
// be in both. Against the original Arabic, a writer's rewrite is held
// to the engine's word comparison (negations, figures and signs may not
// change) and to the placeholders and acronyms the original had.
import {
  marketingCheckArabicText, marketingCompareTranscript,
} from "@payroll/engine/marketing";
import { marketingArabicRules } from "./rules";
import { marketingKeptBrandFaults } from "./brand-kept";
import type { MarketingKeptBrand } from "./brand-kept";
import type {
  MarketingArabicFinding, MarketingArabicLine,
} from "./types";

const WESTERN = (s: string) => s.replace(/[\u0660-\u0669]/g,
  (d) => String(d.charCodeAt(0) - 0x660));

/** The things that must be the same in both languages: placeholders
 * such as {domain}, figures, and acronyms of two letters or more. */
export function marketingProtectedTerms(en: string): string[] {
  const src = WESTERN(en);
  const found = [...src.match(/\{[a-z]+\}/g) ?? [],
    ...src.match(/\d+(?:[.,]\d+)?/g) ?? [],
    ...src.match(/\b[A-Z]{2,}[A-Za-z]*\b/g) ?? []];
  return [...new Set(found)];
}

/** How a small figure reads in words, so "1 hour" may be written
 * "ساعة واحدة" and "2 days" "يومان". */
const WORDS: Record<string, RegExp> = {
  "1": /واحد/u, "2": /اثن|ثنت|(يوم|ساعت|دقيقت|شهر|أسبوع|اسبوع)(ان|ين)/u,
  "3": /ثلاث/u, "4": /[أا]ربع/u, "5": /خمس/u, "6": /ست/u, "7": /سبع/u,
  "8": /ثمان/u, "9": /تسع/u, "10": /عشر/u };

/** A code of the English (a currency, VAT, UAE) may be its name in the
 * Arabic. */
const NAMES: Record<string, RegExp> = { AED: /درهم|د\.إ/u, USD: /دولار/u,
  VAT: /القيمة المضافة/u, UAE: /الإمارات|إماراتي/u,
  AI: /ذكاء (?:ال)?[اإ]صطناعي/u, HR: /موارد (?:ال)?بشرية/u };

/** Whether the text holds the code, or its Arabic name. */
const holds = (ar: string, code: string) => ar.includes(code)
  || NAMES[code]?.test(ar) === true;

/** Terms of the English that the Arabic lacks. */
export function marketingBilingualFaults(
  l: MarketingArabicLine,
): MarketingArabicFinding[] {
  if (l.en === undefined) return [];
  const ar = WESTERN(l.ar);
  return marketingProtectedTerms(l.en).filter((t) => !holds(ar, t)
    && !WORDS[t]?.test(ar))
    .map((t) => ({ source: "bilingual", line: l.id, excerpt: t,
      message: `"${t}" is in the English source and not in the Arabic` }));
}

const BRAND = { numerals: { default: "western" as const }, terms: [],
  neverDiffer: [] };

/** Engine faults of each line (advice does not count). */
export function marketingEngineFaults(
  lines: readonly MarketingArabicLine[], kept?: MarketingKeptBrand,
): MarketingArabicFinding[] {
  const out: MarketingArabicFinding[] = [];
  for (const l of lines) {
    const r = marketingCheckArabicText({ text: l.ar, brand: BRAND });
    if (!("result" in r)) {
      out.push({ source: "engine", line: l.id, excerpt: "",
        message: "the engine could not read this line" });
      continue;
    }
    for (const f of r.result.faults) {
      if (f.level !== "fault") continue;
      out.push({ source: "engine", line: l.id, excerpt: f.excerpt,
        message: `${f.rule}: ${f.message}`,
        ...(f.fix !== undefined ? { fix: f.fix } : {}) });
    }
    out.push(...marketingBilingualFaults(l));
  }
  return [...out, ...marketingArabicRules(lines),
    ...(kept ? marketingKeptBrandFaults(lines, kept) : [])];
}

/** After a rewrite: what the writer dropped of the original's
 * placeholders, figures and acronyms, and a word that must not differ
 * (a negation, a figure, a sign) by the engine's comparison. */
export function marketingRewriteDrift(
  before: MarketingArabicLine, after: MarketingArabicLine,
): MarketingArabicFinding[] {
  const fault = (message: string): MarketingArabicFinding[] => [{
    source: "engine", line: after.id, excerpt: after.ar, message }];
  const lost = marketingProtectedTerms(before.ar).filter((t) =>
    !holds(WESTERN(after.ar), t));
  if (lost.length > 0) return fault(`the rewrite dropped ${lost.join(", ")}`);
  if (before.ar === after.ar) return [];
  // Placeholders and Latin labels are checked above; the comparison is
  // for the Arabic words, so they are taken out of both sides.
  const plain = (t: string) => t.replace(/\{[a-z]+\}|[A-Za-z]+/g, " ");
  // On a line of a few words any rewrite differs in most of them.
  if (plain(before.ar).trim().split(/\s+/).length < 5) return [];
  const r = marketingCompareTranscript({ script: plain(before.ar),
    transcript: plain(after.ar), protectedTerms: [], failAt: 1 });
  return "result" in r && r.result === "failed"
    ? fault(`the rewrite changed a word that must not differ: ${
      r.reasons.join(" ")}`) : [];
}
