// Taste lint: finds English and Arabic stock phrasing and Gulf cliches
// in written copy, each finding with its reason and its fix. It judges
// words, not ideas: a clean result does not mean the work is good, and
// a person still scores the piece (taste-score.ts). The verdict follows
// the pack's rule: a tell counts when several appear together, or one
// appears with no reason on file.
import {
  MARKETING_RUNAWAY_CHARS, MARKETING_RUNAWAY_ITEMS,
} from "@payroll/contract";
import { z } from "zod";
import { marketingCarriesArabic } from "./arabic-normalise";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import { MARKETING_TASTE_ARABIC } from "./taste-entries-ar";
import { MARKETING_TASTE_ENGLISH } from "./taste-entries-en";
import { MARKETING_TASTE_GULF } from "./taste-entries-gulf";
import type { MarketingTasteEntry } from "./taste-entry";
import { marketingTasteHabits } from "./taste-lint-structure";

export const MARKETING_TASTE_LINT_CODES = ["invalid-input"] as const;
type Refused = MarketingRefusal<"invalid-input">;

/** Every entry the lint holds, for a caller that lists them. */
export const MARKETING_TASTE_ENTRIES: readonly MarketingTasteEntry[] = [
  ...MARKETING_TASTE_ENGLISH, ...MARKETING_TASTE_ARABIC,
  ...MARKETING_TASTE_GULF];

const Input = z.strictObject({
  // bound: guard: one text checked in memory
  text: z.string().max(200_000),
  /** Season of the piece; seasonal symbols pass in their season. */
  season: z.string().trim().toLowerCase()
    .max(MARKETING_RUNAWAY_ITEMS).optional(),
  /** Entry id to the reason the tell stays; a person's reason. */
  reasons: z.record(z.string().max(MARKETING_RUNAWAY_ITEMS),
    z.string().trim().min(10).max(MARKETING_RUNAWAY_CHARS)).optional(),
});

/** One finding, with its place (UTF-16 offsets) and why. */
export type MarketingTasteFinding = {
  id: string; kind: "tell" | "cliche" | "habit"; lang: "en" | "ar";
  weight: "strong" | "weak"; start: number; end: number; excerpt: string;
  reason: string; fix: string;
  /** The reason on file that lets this one stay, if any. */
  waivedBy?: string;
};

export type MarketingTasteLint = {
  findings: MarketingTasteFinding[];
  open: number; waived: number;
  /** clean: nothing open; watch: weak tells below three and no strong
   * one; fix: a strong tell, or three or more tells, is open. */
  verdict: "clean" | "watch" | "fix";
  says: string;
};

function scan(text: string, e: MarketingTasteEntry, season?: string) {
  if (e.seasons && season && e.seasons.includes(season)) return [];
  const out: MarketingTasteFinding[] = [];
  for (const m of text.matchAll(e.re)) {
    const raw = m[0];
    const lead = raw.length - raw.trimStart().length;
    const start = m.index! + lead;
    const end = m.index! + raw.trimEnd().length;
    if (end <= start) continue;
    out.push({ id: e.id, kind: e.kind, lang: e.lang, weight: e.weight,
      start, end, excerpt: text.slice(start, end), reason: e.reason,
      fix: e.fix });
  }
  return out;
}

function judge(findings: MarketingTasteFinding[]) {
  const open = findings.filter((f) => f.waivedBy === undefined);
  const strong = open.some((f) => f.weight === "strong");
  const verdict = strong || open.length >= 3 ? "fix"
    : open.length > 0 ? "watch" : "clean";
  return { open: open.length, waived: findings.length - open.length,
    verdict } as const;
}

function says(v: MarketingTasteLint["verdict"], open: number) {
  if (v === "clean") return "No stock phrasing found within the rules we hold.";
  if (v === "watch") return `${open} weak tell(s) open; fix them if they ` +
    "sit together with others.";
  return `${open} tell(s) open; fix each or file a reason.`;
}

function run(text: string, season?: string,
  reasons: Record<string, string> = {}): MarketingTasteLint {
  const arabic = marketingCarriesArabic(text);
  const latin = /[A-Za-z]/.test(text);
  const entries = MARKETING_TASTE_ENTRIES.filter((e) =>
    e.lang === "ar" ? arabic : latin);
  const found = entries.flatMap((e) => scan(text, e, season));
  const habits = marketingTasteHabits(text).map((h) =>
    ({ ...h, kind: "habit" as const, excerpt: text.slice(h.start, h.end) }));
  const findings = [...found, ...habits].sort((a, b) =>
    a.start - b.start || a.end - b.end).map((f) =>
    reasons[f.id] ? { ...f, waivedBy: reasons[f.id]! } : f);
  const j = judge(findings);
  return { findings, ...j, says: says(j.verdict, j.open) };
}

/**
 * Lints written copy for English and Arabic stock phrasing and Gulf
 * cliches. Arabic entries match with vowel marks and tatweel ignored.
 * A finding with a reason on file under its id is waived, not hidden.
 * It never throws.
 */
export function marketingTasteLint(input: unknown):
  | { ok: true; result: MarketingTasteLint } | Refused {
  const p = Input.safeParse(input);
  if (!p.success) {
    return marketingRefuse("invalid-input", "The input is not valid.");
  }
  try {
    return { ok: true, result: run(p.data.text, p.data.season,
      p.data.reasons) };
  } catch {
    return marketingRefuse("invalid-input", "The text could not be read.");
  }
}
