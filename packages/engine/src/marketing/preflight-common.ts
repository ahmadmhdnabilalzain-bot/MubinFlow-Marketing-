// Pre-flight gates: shared shapes and the word scanner. A gate has
// three outcomes: pass, hold (with the reason and the place) or read
// (a human decides). A pass never says a piece is legal; it says only
// that nothing was found within the rules we hold.
// Sources: skills/compliance/preflight-check.md; docs/research/
// local-reads.md (read 11 Dec 2026). No clock is read here: the caller
// gives today as YYYY-MM-DD.
import { z } from "zod";
import { marketingArabicNormalise } from "./arabic-normalise";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";

/** Why a gate could not be run. */
export const MARKETING_PREFLIGHT_CODES = ["invalid-input"] as const;
export type MarketingPreflightCode =
  (typeof MARKETING_PREFLIGHT_CODES)[number];
export type MarketingPreflightRefusal =
  MarketingRefusal<MarketingPreflightCode>;

/** The topics a gate can speak for. */
export type MarketingPreflightTopic =
  | "claims" | "offers" | "endorsement" | "consent" | "policy";

/** One listed word or phrase and where we got it. */
export type MarketingPreflightTerm = {
  term: string;
  lang: "en" | "ar";
  /** Why this word matters. */
  topic: string;
  /** The page or file that supports it, or "house rule". */
  source: string;
};

/** Where in the comparable text (see `normalised`) a hit sits. */
export type MarketingPreflightPlace = {
  start: number;
  end: number;
  excerpt: string;
};

/** One reason a gate did not pass. */
export type MarketingPreflightFinding = {
  rule: string;
  reason: string;
  source: string;
  place?: MarketingPreflightPlace;
};

/** What one gate came to. */
export type MarketingGateResult = {
  ok: true;
  gate: MarketingPreflightTopic;
  outcome: "pass" | "hold" | "read";
  findings: MarketingPreflightFinding[];
  note: string;
};

export const MARKETING_PREFLIGHT_NOTE =
  "Within the rules we hold; this is not a finding that the piece is "
  + "legal.";

export const marketingPreflightDate = z.string()
  .regex(/^\d{4}-\d{2}-\d{2}$/).refine((s) =>
    !Number.isNaN(Date.parse(`${s}T00:00:00Z`)));

/** Builds a gate result; holds win over read, read over pass. A read
 * is a blind reader's ruling (preflight-read.ts); never a person. */
export function marketingPreflightResult(gate: MarketingPreflightTopic,
  holds: MarketingPreflightFinding[],
  reads: MarketingPreflightFinding[] = []): MarketingGateResult {
  const outcome = holds.length ? "hold" : reads.length ? "read" : "pass";
  return { ok: true, gate, outcome, findings: [...holds, ...reads],
    note: MARKETING_PREFLIGHT_NOTE };
}

/** The refusal for input that does not fit. */
export const marketingPreflightBad = (): MarketingPreflightRefusal =>
  marketingRefuse("invalid-input", "The pre-flight input is not valid.");

const ARTICLE = ["ال", "وال"];
const PREFIX = ["و", "ف", "ب", "ل", "ك"];

/** The forms a word may be read as: bare, without the article, and
 * without one attached particle. */
function forms(w: string): Set<string> {
  const out = new Set<string>([w]);
  const add = (x: string) => { if (x.length > 1) out.add(x); };
  for (const a of ARTICLE) if (w.startsWith(a)) add(w.slice(a.length));
  for (const p of PREFIX) {
    if (!w.startsWith(p)) continue;
    add(w.slice(1));
    if (w.slice(1).startsWith("ال")) add(w.slice(3));
  }
  return out;
}

type Token = { w: string; start: number; end: number };

function tokens(text: string): Token[] {
  const out: Token[] = [];
  const re = /\S+/gu;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    out.push({ w: m[0], start: m.index, end: m.index + m[0].length });
  }
  return out;
}

/** One hit: the listed entry and where it sits. */
export type MarketingPreflightHit = {
  entry: MarketingPreflightTerm;
  place: MarketingPreflightPlace;
};

/** Every place a listed term appears as whole words in the comparable
 * text, in either language. Nothing is read from outside. */
export function marketingPreflightScan(normalised: string,
  list: readonly MarketingPreflightTerm[]): MarketingPreflightHit[] {
  const toks = tokens(normalised);
  const sets = toks.map((t) => forms(t.w));
  const hits: MarketingPreflightHit[] = [];
  for (const entry of list) {
    const want = marketingArabicNormalise(entry.term).split(" ");
    if (want.length === 0 || want[0] === "") continue;
    for (let i = 0; i + want.length <= toks.length; i++) {
      if (!want.every((w, k) => sets[i + k]!.has(w))) continue;
      const start = toks[i]!.start;
      const end = toks[i + want.length - 1]!.end;
      hits.push({ entry, place: { start, end,
        excerpt: normalised.slice(start, end) } });
    }
  }
  return hits.sort((a, b) => a.place.start - b.place.start);
}

/** The text a gate reads, comparable. Not text gives "". */
export const marketingPreflightText = (text: unknown): string =>
  marketingArabicNormalise(text);

/** A finding from a hit. */
export function marketingPreflightFinding(rule: string, reason: string,
  hit: MarketingPreflightHit): MarketingPreflightFinding {
  return { rule, reason, source: hit.entry.source, place: hit.place };
}
