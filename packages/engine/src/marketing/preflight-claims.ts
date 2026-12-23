// The claims gate: superlatives, numbers, comparisons, and health and
// finance words each need evidence attached, in date, or they hold.
// Sources are in preflight-words.ts; the substantiation record fields
// follow skills/compliance/comparative-and-endorsements.md s2.
import {
  MARKETING_RUNAWAY_CHARS, MARKETING_RUNAWAY_ITEMS,
} from "@payroll/contract";
import { z } from "zod";
import {
  marketingPreflightBad, marketingPreflightDate,
  marketingPreflightFinding, marketingPreflightResult,
  marketingPreflightScan, marketingPreflightText,
} from "./preflight-common";
import type {
  MarketingGateResult, MarketingPreflightFinding,
  MarketingPreflightHit, MarketingPreflightRefusal,
} from "./preflight-common";
import {
  MARKETING_COMPARATIVES, MARKETING_FINANCE, MARKETING_HEALTH,
  MARKETING_NO_EVIDENCE, MARKETING_SUPERLATIVES,
} from "./preflight-words";
import { marketingArabicNormalise } from "./arabic-normalise";
import {
  MARKETING_CHILD_WORDS, MARKETING_ENDORSEMENT,
  MARKETING_RISK_REDUCTION, MARKETING_SAFETY_CHILD,
  MARKETING_SAFETY_STRONG, marketingOrdinalFirst, marketingOriginFirst,
} from "./preflight-words-child";

const Evidence = z.strictObject({
  /** The exact wording the record supports. */
  wording: z.string().min(1).max(MARKETING_RUNAWAY_CHARS),
  /** The topic it covers; "any" covers every claim in that wording. */
  topic: z.enum(["superlative", "number", "comparative", "health",
    "finance", "guarantee", "safety", "endorsement", "risk-reduction"]),
  source: z.string().min(1).max(MARKETING_RUNAWAY_CHARS),
  checkedBy: z.string().min(1).max(MARKETING_RUNAWAY_CHARS),
  expiresOn: marketingPreflightDate,
});
const Input = z.strictObject({
  text: z.string().max(MARKETING_RUNAWAY_CHARS),
  today: marketingPreflightDate,
  evidence: z.array(Evidence).max(MARKETING_RUNAWAY_ITEMS).default([]),
  /** Products for babies and children raise the level. */
  audience: z.enum(["general", "babies-children"]).default("general"),
});

const NEEDS: Record<string, string> = {
  safety: "the test report or certificate, naming the standard, the "
    + "body that issued it, its date and the product it covers",
  endorsement: "the named professional's written consent, their "
    + "registration, and the sector approval where one is needed",
  "risk-reduction": "the study or the authority's own statement that "
    + "supports the exact wording, with its date",
};

// Arabic units as the comparable text writes them (ta marbuta as ha).
const AR_UNITS = "(?:عميل|عملاء|زبون|زبائن|مستخدم|مستخدمين|طلب|طلبات|"
  + "تقييم|تقييمات|سنه|سنوات|سنين|عام|عاما|اعوام|مره|مرات)(?!\\p{L})";
const NUM = "(\\d[\\d.]*)\\s*(%|percent|x|times|customers|clients|"
  + `users|orders|reviews|years|${AR_UNITS})`;
const NUMBER_RE = new RegExp(NUM, "gu");
const OFF_NEAR = /\b(off|discount|sale|save)\b|خصم|تخفيض/;

/** Figures in the text that are not a price cut: each is a claim. */
function numberHits(normalised: string): MarketingPreflightHit[] {
  const out: MarketingPreflightHit[] = [];
  for (const m of normalised.matchAll(NUMBER_RE)) {
    const start = m.index ?? 0;
    const end = start + m[0].length;
    const around = normalised.slice(Math.max(0, start - 12), end + 12);
    if (OFF_NEAR.test(around)) continue;
    out.push({ entry: { term: m[0], lang: "en", topic: "number",
      source: "S18 Advertising Guide: no exaggeration (S11 misleading)" },
    place: { start, end, excerpt: m[0] } });
  }
  return out;
}

type Ev = z.infer<typeof Evidence>;

function covers(e: Ev, hit: MarketingPreflightHit, text: string): boolean {
  const topic = hit.entry.topic;
  const kind = topic.startsWith("finance") ? "finance"
    : topic.startsWith("health") ? "health" : topic;
  if (e.topic !== kind) return false;
  const w = marketingArabicNormalise(e.wording);
  const from = text.lastIndexOf(" ", hit.place.start - 1) + 1;
  const to = text.indexOf(" ", hit.place.end + 40);
  const near = text.slice(from, to === -1 ? text.length : to);
  return w !== "" && (near.includes(w) || w.includes(hit.place.excerpt));
}

function judge(h: MarketingPreflightHit, ev: Ev[], text: string,
  today: string): MarketingPreflightFinding | null {
  const have = ev.filter((e) => covers(e, h, text));
  const q = `"${h.place.excerpt}"`;
  const need = NEEDS[h.entry.topic];
  if (have.length === 0) return marketingPreflightFinding(
    `${h.entry.topic}-without-evidence`,
    `${q} is a ${h.entry.topic} claim with no evidence attached`
    + (need ? `; it needs ${need}.` : "."), h);
  if (have.every((e) => e.expiresOn < today)) return marketingPreflightFinding(
    `${h.entry.topic}-evidence-expired`,
    `The evidence for ${q} ran out before ${today}.`, h);
  return null;
}

/** Drops an ordinal or origin "first" and any hit inside a longer hit. */
function tidy(hits: MarketingPreflightHit[], text: string):
  MarketingPreflightHit[] {
  const len = (h: MarketingPreflightHit) => h.place.end - h.place.start;
  return hits.filter((h) => !(h.entry.term === "first"
    && (marketingOrdinalFirst(text, h.place.end)
    || marketingOriginFirst(text, h.place.start, h.place.end))))
    .filter((h, _i, all) => !all.some((o) => o !== h
      && o.place.start <= h.place.start && o.place.end >= h.place.end
      && len(o) > len(h)));
}

/** Checks the claims in a piece: a claim with no evidence, or with
 * evidence past its date, holds; words evidence cannot clear hold too:
 * nothing here lets a reader or a person clear them. */
export function marketingPreflightClaims(input: unknown):
  MarketingGateResult | MarketingPreflightRefusal {
  const p = Input.safeParse(input);
  if (!p.success) return marketingPreflightBad();
  const text = marketingPreflightText(p.data.text);
  const person = marketingPreflightScan(text, MARKETING_NO_EVIDENCE);
  const child = p.data.audience === "babies-children"
    || marketingPreflightScan(text, MARKETING_CHILD_WORDS).length > 0;
  const unclear = person.map((h) => marketingPreflightFinding(
    "claim-needs-evidence", `"${h.place.excerpt}" is a claim evidence `
    + "cannot clear; it is held until the wording is changed.", h));
  const hits = tidy([
    ...marketingPreflightScan(text, MARKETING_SUPERLATIVES),
    ...marketingPreflightScan(text, MARKETING_COMPARATIVES),
    ...marketingPreflightScan(text, MARKETING_HEALTH),
    ...marketingPreflightScan(text, MARKETING_FINANCE),
    ...marketingPreflightScan(text, MARKETING_SAFETY_STRONG),
    ...marketingPreflightScan(text, MARKETING_ENDORSEMENT),
    ...marketingPreflightScan(text, MARKETING_RISK_REDUCTION),
    ...(child ? marketingPreflightScan(text, MARKETING_SAFETY_CHILD) : []),
    ...numberHits(text),
  ], text).filter((h) => !person.some((q) => q.place.start <= h.place.start
    && q.place.end >= h.place.end));
  const holds = hits.map((h) => judge(h, p.data.evidence, text,
    p.data.today)).filter((x): x is MarketingPreflightFinding => x !== null);
  return marketingPreflightResult("claims", [...holds, ...unclear]);
}
