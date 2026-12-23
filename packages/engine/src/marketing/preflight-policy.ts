// The platform and sector gate: restricted sectors, by words in the
// piece or by what the client record declares. A banned sector holds;
// a sector that needs an authority's approval holds until the approval
// is on record and in date; others go to a blind reader. Sources: Executive
// Regulation Art. 33 items 9 and 10 (S73; local-reads s8.2) and Meta
// Health and wellness (local-reads s3): weight-loss ads are for people
// aged 18 or over. Meta's own sector lists are not held here: the
// blind reader is given the platform's current page by the caller.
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
import { marketingPreflightTermsCheck, marketingStripClientQuotes }
  from "./preflight-terms";
import {
  MARKETING_APPROVAL_SECTORS, MARKETING_BANNED_SECTORS,
} from "./preflight-words-more";
import { MARKETING_PERSON_SECTORS } from "./preflight-words-more";
import { marketingDeclaredHits, marketingSectorOf,
  marketingUnknownSectors } from "./preflight-sectors";

const Input = z.strictObject({
  text: z.string().max(MARKETING_RUNAWAY_CHARS),
  today: marketingPreflightDate,
  /** Sectors the client record names (for example "health"). */
  // bound: id: each entry is a name
  declaredSectors: z.array(z.string().min(1).max(40))
    .max(MARKETING_RUNAWAY_ITEMS).default([]),
  approvals: z.array(z.strictObject({
    sector: z.string().min(1).max(MARKETING_RUNAWAY_ITEMS),
    authority: z.string().min(1).max(MARKETING_RUNAWAY_CHARS),
    ref: z.string().min(1).max(MARKETING_RUNAWAY_CHARS),
    expiresOn: marketingPreflightDate.optional(),
  })).max(MARKETING_RUNAWAY_ITEMS).default([]),
  /** A written exception for a banned sector: the client's own legal
   * line. */
  exceptions: z.array(z.strictObject({
    sector: z.string().min(1).max(MARKETING_RUNAWAY_ITEMS),
    by: z.string().min(1).max(MARKETING_RUNAWAY_CHARS),
  })).max(MARKETING_RUNAWAY_ITEMS).default([]),
  /** The lowest age the audience is set to, when it is set. */
  audienceMinAge: z.number().int().min(13).max(99).optional(),
  /** The client's delivery and warranty terms, as evidence. */
  terms: z.array(z.unknown()).max(MARKETING_RUNAWAY_ITEMS).optional(),
});

/** The first hit for each sector. */
function bySector(hits: MarketingPreflightHit[]) {
  const out = new Map<string, MarketingPreflightHit>();
  for (const h of hits) if (!out.has(h.entry.topic)) out.set(h.entry.topic, h);
  return out;
}

type In = z.infer<typeof Input>;
type Out = { holds: MarketingPreflightFinding[];
  reads: MarketingPreflightFinding[] };

/** The sectors the words show, then those the client record names. */
function touched(f: In, text: string,
  list: typeof MARKETING_BANNED_SECTORS, kind: "banned" | "approval" |
  "person") {
  const out = bySector(marketingPreflightScan(text, list));
  for (const h of marketingDeclaredHits(f.declaredSectors, kind)) {
    if (!out.has(h.entry.topic)) out.set(h.entry.topic, h);
  }
  return out;
}

function banned(f: In, text: string, o: Out): void {
  for (const [sector, h] of touched(f, text, MARKETING_BANNED_SECTORS,
    "banned")) {
    const ex = f.exceptions.find((e) => e.sector === sector);
    (ex ? o.reads : o.holds).push(marketingPreflightFinding(
      ex ? "banned-sector-exception" : "banned-sector", ex
        ? `${sector}: a written exception from ${ex.by} is on record; `
        + "a blind reader confirms it applies."
        : `${sector} promotion is barred in any wording.`, h));
  }
}

function approvals(f: In, text: string, o: Out): void {
  for (const [sector, h] of touched(f, text, MARKETING_APPROVAL_SECTORS,
    "approval")) {
    const a = f.approvals.find((x) =>
      marketingSectorOf(x.sector) === sector);
    if (a === undefined) o.holds.push(marketingPreflightFinding(
      "approval-missing", `${sector}: no authority approval on record.`,
      h));
    else if (a.expiresOn !== undefined && a.expiresOn < f.today) {
      o.holds.push(marketingPreflightFinding("approval-expired",
        `${sector}: the approval from ${a.authority} ran out on `
        + `${a.expiresOn}.`, h));
    }
  }
}

function others(f: In, text: string, o: Out): void {
  for (const [sector, h] of touched(f, text, MARKETING_PERSON_SECTORS,
    "person")) {
    if (sector === "weight-loss" && (f.audienceMinAge ?? 0) < 18) {
      o.holds.push(marketingPreflightFinding("weight-loss-audience-age",
        "Weight-loss ads must be aimed at people aged 18 or over; the "
        + "audience age is under 18 or not set.", h));
    } else o.reads.push(marketingPreflightFinding("sector-for-a-reader",
      `${sector} is a restricted topic: a blind reader reads the `
      + "platform's current policy and rules.", h));
  }
}

function termsGate(f: In, text: string, o: Out): void {
  for (const x of marketingPreflightTermsCheck(text, f.today,
    f.terms ?? [], ["delivery", "warranty"])) {
    (x.rule === "terms-out-of-date" ? o.reads : o.holds).push(x);
  }
}

/** Checks the sectors a piece touches. */
export function marketingPreflightPolicy(input: unknown):
  MarketingGateResult | MarketingPreflightRefusal {
  const p = Input.safeParse(input);
  if (!p.success) return marketingPreflightBad();
  const text = marketingPreflightText(
    marketingStripClientQuotes(p.data.text));
  const o: Out = { holds: [], reads: [] };
  banned(p.data, text, o);
  approvals(p.data, text, o);
  others(p.data, text, o);
  o.holds.push(...marketingUnknownSectors(p.data.declaredSectors));
  termsGate(p.data, text, o);
  return marketingPreflightResult("policy", o.holds, o.reads);
}
