// The faults for which a client brief is returned. An honest "not
// known" is never one: a missing answer is a standing, not a fault.
import {
  marketingBriefAsks, marketingSameField,
} from "./brief-standing";

/** Every reason a brief is returned. */
export const BRIEF_FAULT_CODES = [
  "unsourced-value", "observed-as-stated", "already-answered",
] as const;
/** A reason a brief is returned. */
export type BriefFaultCode = (typeof BRIEF_FAULT_CODES)[number];
/** One fault: its code, the field, and a sentence. */
export type BriefFault = { code: BriefFaultCode; field: string;
  why: string };

/** What the brief is read against: what the client wrote (stated).
 * `observed` is the study's public text, kept
 * for readers that have it; no rule needs it yet. */
export type BriefReadInput = {
  body: unknown; stated: string; observed: string;
  /** What the client entered at set-up (sums): it also sources a figure. */
  entered?: string;
  /** The brief fields already recorded from the site, profiles or
   * licence (`LEDGER.md` 4bp): a question on one is refused. */
  recorded?: readonly string[] };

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
    if (!STATED_ONLY.includes(field)) return [];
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
    why: "the client wrote nothing, so this is observed, "
      + "not the client's word" }));
}

// what was read from the licence, the site or a profile is not left out
function readFaults(i: BriefReadInput): BriefFault[] {
  return marketingBriefAsks(i.body).filter((a) => (i.recorded ?? [])
    .some((r) => marketingSameField(r, a.field))).map((a) => ({
    code: "already-answered" as const, field: a.field,
    why: "already recorded from the site, profiles or licence" }));
}

/** The brief read: its faults, or nothing when it is signable. A
 * line left out is not a fault. */
export function marketingBriefReview(i: BriefReadInput):
  { ok: true } | { ok: false; faults: BriefFault[] } {
  const faults = [...valueFaults(i), ...evidenceFaults(i),
    ...readFaults(i)];
  return faults.length > 0 ? { ok: false, faults } : { ok: true };
}
