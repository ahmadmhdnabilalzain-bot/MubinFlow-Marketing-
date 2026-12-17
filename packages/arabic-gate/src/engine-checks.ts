// The engine's own checks, run first (LEDGER 4me): the written-text
// rules (`marketingCheckArabicText`: numerals, direction hazards, term
// spelling, absolute claims) and a bilingual check of each Arabic line
// against its English source: placeholders, figures and acronyms must
// be in both. Against an earlier round's Arabic, the engine's
// transcript comparison holds the protected terms and figures fixed
// while a writer fixes the rest.
import {
  marketingCheckArabicText, marketingCompareTranscript,
} from "@payroll/engine/marketing";
import { marketingArabicRules } from "./rules";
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

/** Terms of the English that the Arabic lacks. */
export function marketingBilingualFaults(
  l: MarketingArabicLine,
): MarketingArabicFinding[] {
  if (l.en === undefined) return [];
  const ar = WESTERN(l.ar);
  return marketingProtectedTerms(l.en).filter((t) => !ar.includes(t))
    .map((t) => ({ source: "bilingual", line: l.id, excerpt: t,
      message: `"${t}" is in the English source and not in the Arabic` }));
}

const BRAND = { numerals: { default: "western" as const }, terms: [],
  neverDiffer: [] };

/** Engine faults of each line (advice does not count). */
export function marketingEngineFaults(
  lines: readonly MarketingArabicLine[],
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
  return [...out, ...marketingArabicRules(lines)];
}

/** After a rewrite: protected terms and figures of a line that the
 * writer changed or dropped. */
export function marketingRewriteDrift(
  before: MarketingArabicLine, after: MarketingArabicLine,
): MarketingArabicFinding[] {
  const terms = marketingProtectedTerms(before.ar);
  if (terms.length === 0 || before.ar === after.ar) return [];
  const lost = terms.filter((t) => !WESTERN(after.ar).includes(t));
  if (lost.length > 0) return [{ source: "engine", line: after.id,
    excerpt: after.ar, message: `the rewrite dropped ${lost.join(", ")}` }];
  const r = marketingCompareTranscript({ script: before.ar,
    transcript: after.ar, protectedTerms: terms, failAt: 1 });
  if (!("result" in r) || r.result !== "failed") return [];
  return [{ source: "engine", line: after.id, excerpt: after.ar,
    message: "the rewrite changed a protected term or figure: "
      + r.reasons.join(" ") }];
}
