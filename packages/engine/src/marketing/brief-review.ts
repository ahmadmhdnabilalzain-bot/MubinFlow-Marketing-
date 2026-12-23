// The faults for which a client brief is returned. An honest "not
// known" is never one: a missing answer is a standing, not a fault.
import {
  marketingBriefAsks, marketingBriefStanding, marketingQuestionRefusal,
  marketingSameField,
} from "./brief-standing";
import type { BriefStanding } from "./brief-standing";
import { marketingBriefAssumed } from "./brief-assumed";

/** Every reason a brief is returned. */
export const BRIEF_FAULT_CODES = [
  "unsourced-value", "observed-as-stated", "already-answered",
  "no-question", "question-without-gap", "recorded-question",
  "proposal-not-known",
] as const;
/** A reason a brief is returned. */
export type BriefFaultCode = (typeof BRIEF_FAULT_CODES)[number];
/** One fault: its code, the field, and a sentence. */
export type BriefFault = { code: BriefFaultCode; field: string;
  why: string };

/** What the brief is read against: how the client came and what the
 * client wrote (stated). `observed` is the study's public text, kept
 * for readers that have it; no rule needs it yet. */
export type BriefReadInput = { cameBy: "self-serve" | "proposal";
  body: unknown; stated: string; observed: string;
  /** What the client entered at set-up (sums): it also sources a figure. */
  entered?: string;
  /** The brief fields already recorded from the site, profiles or
   * licence (`LEDGER.md` 4bp): a question on one is refused. */
  recorded?: readonly string[] };

/** The fields a proposal fixes: a proposal client's brief is returned
 * while any of them is "not known". */
export const BRIEF_PROPOSAL_FIELDS = [
  "businessGoal", "goalTargetCeilingLeadDefinition.metric",
  "goalTargetCeilingLeadDefinition.baselineValue",
  "goalTargetCeilingLeadDefinition.targetValue",
  "goalTargetCeilingLeadDefinition.targetDate",
  "goalTargetCeilingLeadDefinition.costCeiling",
  "budget.mediaMonthly", "budget.agencyFee",
] as const;

/** Fields only the client states: a known value must be in the client's
 * notes. The others (a licence, a phone) may come from a file or a
 * page, so only a question the notes already answer is a fault. */
const STATED_ONLY = ["budget.mediaMonthly"];

const squash = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const money = (n: string) => Number(n.replace(/,/g, "")).toFixed(2);
const all = (t: string, r: RegExp) => [...t.matchAll(r)];

/** The values a text states for a field the client alone knows. */
const SAYS: Record<string, (t: string) => string[]> = {
  "snapshot.zone": (t) => [
    ...(/free[\s-]?zone/i.test(t) ? ["free-zone"] : []),
    ...(/\bmainland\b/i.test(t) ? ["mainland"] : [])],
  "budget.platformPayer": (t) => [
    ...(/\b(our|my|client)\s+(own\s+)?card\b/i.test(t)
      ? ["client-card"] : []),
    ...(/\bagency'?s?\s+card\b/i.test(t) ? ["agency-card"] : []),
    ...(/\binvoic/i.test(t) ? ["invoiced"] : [])],
  "budget.mediaMonthly": (t) => all(t, /AED\s?(\d[\d,]*(?:\.\d+)?)/gi)
    .map((m) => money(m[1] ?? "0")),
  "snapshot.licenceNumber": (t) => all(t,
    /licen[cs]e[^\d]{0,24}(\d[\d-]{4,})/gi).map((m) => squash(m[1] ?? "")),
  "snapshot.phone": (t) => all(t, /\+?\d[\d\s()-]{7,}\d/g)
    .map((m) => squash(m[0])),
};

function valueAt(body: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((v, k) =>
    typeof v === "object" && v !== null
      ? (v as Record<string, unknown>)[k] : undefined, body);
}

const isAsk = (v: unknown) => typeof v === "object" && v !== null
  && "notKnown" in v;
/** An assumed value is graded as such and is never the client's word. */
const isAssumed = (v: unknown) => typeof v === "object" && v !== null
  && "assumed" in v;

/** A figure written before the currency, in either script's digits.
 * It only sources a stated figure: a price of goods written this way
 * must not count as an answer to the budget question. */
function figureFirst(t: string): string[] {
  const plain = t.replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x660))
    .replace(/٬/g, ",");
  return all(plain, /(\d[\d,]*(?:\.\d+)?)\s?(?:AED\b|Dhs?\b|dirhams?\b|درهم)/gi)
    .map((m) => money(m[1] ?? "0"));
}

function sourced(field: string, value: unknown, text: string): boolean {
  const say = [...(SAYS[field]?.(text) ?? []),
    ...(field === "budget.mediaMonthly" ? figureFirst(text) : [])];
  const mine = typeof value === "string" ? value : "";
  return say.includes(mine) || say.includes(squash(mine))
    || (mine !== "" && squash(text).includes(squash(mine)));
}

function valueFaults(i: BriefReadInput): BriefFault[] {
  const fault = (code: BriefFaultCode, field: string, why: string):
    BriefFault[] => [{ code, field, why }];
  return Object.keys(SAYS).flatMap((field) => {
    const v = valueAt(i.body, field);
    if (v === undefined) return [];
    if (isAsk(v)) {
      return (SAYS[field]?.(i.stated) ?? []).length === 0 ? []
        : fault("already-answered", field,
          "the client's own notes already answer this");
    }
    if (!STATED_ONLY.includes(field) || isAssumed(v)) return [];
    const own = `${i.stated}\n${i.entered ?? ""}`;
    return sourced(field, v, own) ? [] : fault("unsourced-value", field,
      "a value is stated, and the client's notes do not hold it");
  });
}

function evidenceFaults(i: BriefReadInput): BriefFault[] {
  if (i.stated.trim() !== "") return [];
  const rows = valueAt(i.body, "competitors");
  const said = (e: unknown) => e === "stated";
  const own = said(valueAt(i.body, "customers.sourceOfClaims"))
    ? ["customers.sourceOfClaims"] : [];
  const rival = (Array.isArray(rows) ? rows : []).flatMap((r, n) =>
    said((r as { evidence?: unknown }).evidence)
      ? [`competitors.${n}.evidence`] : []);
  return [...own, ...rival].map((field) => ({
    code: "observed-as-stated" as const, field,
    why: "the client wrote nothing, so this is observed or assumed, "
      + "not the client's word" }));
}

function questionFaults(body: unknown, recorded: readonly string[]):
BriefFault[] {
  const q = valueAt(body, "questionsForClient") as
    { questions?: { field: string }[] } | undefined;
  const have = (q?.questions ?? []).map((x) => x.field);
  const gaps = marketingBriefAsks(body);
  const missing = gaps.filter((g) =>
    !have.some((f) => marketingSameField(f, g.field))).map((g) => ({
    code: "no-question" as const, field: g.field,
    why: "the brief says not known and the client is never asked" }));
  // An assumed field is still put to the client, to confirm or replace.
  const open = [...gaps.map((g) => g.field),
    ...marketingBriefAssumed(body).map((a) => a.field)];
  const stale = have.filter((f) =>
    !open.some((g) => marketingSameField(f, g))).map((f) => ({
    code: "question-without-gap" as const, field: f,
    why: "the client is asked what the brief already holds" }));
  const staleAt = new Set(stale.map((x) => x.field));
  const redundant = have.filter((f) => !staleAt.has(f)).flatMap((f) => {
    const why = marketingQuestionRefusal(f, body, recorded);
    return why === null ? [] : [{ code: "recorded-question" as const,
      field: f, why: `the client is asked what is ${why}` }];
  });
  return [...missing, ...stale, ...redundant];
}

function proposalFaults(i: BriefReadInput): BriefFault[] {
  if (i.cameBy !== "proposal") return [];
  const fields = [...marketingBriefAsks(i.body).map((a) => a.field),
    ...marketingBriefAssumed(i.body).map((a) => a.field)];
  return fields.filter((f) =>
    BRIEF_PROPOSAL_FIELDS.some((p) => marketingSameField(p, f)))
    .map((field) => ({ code: "proposal-not-known" as const, field,
      why: "a proposal client's brief is complete against the proposal" }));
}

/** The standing, with what is assumed shown beside it. */
function withAssumed(body: unknown): BriefStanding {
  const assumed = marketingBriefAssumed(body);
  const st = marketingBriefStanding(body);
  return assumed.length === 0 ? st : { ...st, assumed };
}

/** The brief read: its faults, or its standing when it is signable. A
 * self-serve brief that is `awaiting-client` is signable. */
export function marketingBriefReview(i: BriefReadInput):
  { ok: true; standing: BriefStanding } | { ok: false;
    faults: BriefFault[] } {
  const faults = [...valueFaults(i), ...evidenceFaults(i),
    ...questionFaults(i.body, i.recorded ?? []), ...proposalFaults(i)];
  return faults.length > 0 ? { ok: false, faults }
    : { ok: true, standing: withAssumed(i.body) };
}

/** The brief fields the agency's recommendation leans on: where the
 * brief says "not known" at one, the recommendation states its
 * assumption. The recommendation itself never waits for an answer. */
export const BRIEF_RECOMMENDATION_FIELDS = [
  "budget.mediaMonthly", "budget.agencyFee",
  "goalTargetCeilingLeadDefinition.baselineValue",
  "goalTargetCeilingLeadDefinition.targetValue",
  "goalTargetCeilingLeadDefinition.costCeiling",
] as const;

/** The fields the recommendation leans on that the brief leaves "not
 * known" and the recommendation does not state an assumption for. */
export function marketingUnassumed(brief: unknown, assumed:
  readonly { field: string }[]): string[] {
  return marketingBriefAsks(brief).map((a) => a.field).filter((f) =>
    BRIEF_RECOMMENDATION_FIELDS.some((r) => marketingSameField(r, f))
    && !assumed.some((a) => marketingSameField(a.field, f)));
}
