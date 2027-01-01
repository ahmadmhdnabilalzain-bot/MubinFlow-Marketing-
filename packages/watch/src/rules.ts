// Alert rules are data. Each rule names a kind of check and its
// numbers; `evaluate` turns a snapshot into causes. A cause has a key
// that is the same for as long as the cause is the same, so the book
// can raise it once.
import type { MarketingAgentId }
  from "../../contract/src/marketing-org";
import type { HealthSnapshot } from "./types";
import { digestDay } from "./digest-build";

export type Severity = "info" | "warn" | "critical";

export type Rule = { agent: MarketingAgentId } & (
  | { id: string; kind: "unit-wait"; severity: Severity }
  | { id: string; kind: "failure-rate"; severity: Severity;
    minFailed: number; percent: number }
  | { id: string; kind: "client-budget"; severity: Severity;
    percent: number }
  | { id: string; kind: "vendor-budget"; severity: Severity;
    percent: number }
  | { id: string; kind: "vendor-refusing"; severity: Severity }
  | { id: string; kind: "grant-lapse"; severity: Severity; days: number });

export type Cause = {
  agent: MarketingAgentId; rule: string; severity: Severity;
  key: string; subject: string; client: string | null; message: string;
};

export const DEFAULT_RULES: readonly Rule[] = [
  { agent: "operations-manager",
    id: "wait-past-bound", kind: "unit-wait", severity: "critical" },
  { agent: "operations-manager",
    id: "failure-rate", kind: "failure-rate", severity: "warn",
    minFailed: 5, percent: 20 },
  { agent: "account-manager",
    id: "client-budget-80", kind: "client-budget", severity: "warn",
    percent: 80 },
  { agent: "account-manager",
    id: "client-budget-100", kind: "client-budget",
    severity: "critical", percent: 100 },
  { agent: "operations-manager",
    id: "vendor-budget-80", kind: "vendor-budget", severity: "warn",
    percent: 80 },
  { agent: "operations-manager",
    id: "vendor-budget-100", kind: "vendor-budget",
    severity: "critical", percent: 100 },
  { agent: "operations-manager",
    id: "vendor-refusing", kind: "vendor-refusing", severity: "warn" },
  { agent: "client-onboarding",
    id: "grant-lapse-7", kind: "grant-lapse", severity: "warn",
    days: 7 },
];

const DAY = 86_400_000;
const T = (s: string) => Date.parse(s);
const at = (iso: string) => `${iso.slice(0, 16).replace("T", " ")} UTC`;
const mins = (ms: number) => Math.round(ms / 60_000);

function over(spent: number, budget: number | null, pct: number) {
  return budget !== null && budget > 0 && spent * 100 >= budget * pct;
}

type R<K extends Rule["kind"]> = Extract<Rule, { kind: K }>;
type Ctx = { s: HealthSnapshot; now: number };

const unitWait = (r: R<"unit-wait">, { s, now }: Ctx): Cause[] =>
  s.queue.flatMap((q) => {
    if (q.oldestSince === null || q.boundMs === null) return [];
    const waited = now - T(q.oldestSince);
    if (waited <= q.boundMs) return [];
    return [{ rule: r.id, agent: r.agent, severity: r.severity,
      key: `${r.id}:${q.kind}:${q.oldestSince}`, subject: q.kind,
      client: null, message: `A ${q.kind} unit has waited `
      + `${mins(waited)} min; the bound is ${mins(q.boundMs)} min.` }];
  });

function failureRate(r: R<"failure-rate">, { s, now }: Ctx): Cause[] {
  const { finished, failed } = s.lastHour;
  if (failed < r.minFailed || finished === 0
    || failed * 100 < finished * r.percent) return [];
  const hour = new Date(Math.floor(now / 3_600_000) * 3_600_000)
    .toISOString();
  return [{ rule: r.id, agent: r.agent, severity: r.severity,
    key: `${r.id}:${hour}`,
    subject: "runs", client: null,
    message: `${failed} of ${finished} runs failed in the last hour.` }];
}

const clientBudget = (r: R<"client-budget">, { s }: Ctx): Cause[] =>
  s.costByClient.filter((c) => over(c.spentAed, c.budgetAed, r.percent))
    .map((c) => ({ rule: r.id, agent: r.agent, severity: r.severity,
      key: `${r.id}:${c.name}:${digestDay(s.at)}`, subject: c.name,
      client: c.name, message: `Spend today is ${c.spentAed} of `
      + `${c.budgetAed} AED (${r.percent}% line).` }));

const vendorBudget = (r: R<"vendor-budget">, { s }: Ctx): Cause[] =>
  s.costByVendor.filter((c) => over(c.spentAed, c.budgetAed, r.percent))
    .map((c) => ({ rule: r.id, agent: r.agent, severity: r.severity,
      key: `${r.id}:${c.name}:${digestDay(s.at)}`, subject: c.name,
      client: null, message: `Spend on ${c.name} today is `
      + `${c.spentAed} of ${c.budgetAed} AED (${r.percent}% line).` }));

const refusing = (r: R<"vendor-refusing">, { s, now }: Ctx): Cause[] =>
  s.vendors.filter((v) => v.refusedUntil !== null
    && T(v.refusedUntil) > now).map((v) => ({ rule: r.id, agent: r.agent,
    severity: r.severity,
    key: `${r.id}:${v.vendor}:${v.key}:${v.refusedUntil}`,
    subject: v.vendor, client: null,
    message: `${v.vendor} (${v.key}) is refusing; calls wait until `
      + `${at(v.refusedUntil ?? "")}.` }));

const lapse = (r: R<"grant-lapse">, { s, now }: Ctx): Cause[] =>
  s.grants.filter((g) => T(g.expiresAt) - now <= r.days * DAY)
    .map((g) => ({ rule: r.id, agent: r.agent, severity: r.severity,
      key: `${r.id}:${g.client}:${g.connector}:${g.expiresAt}`,
      subject: g.connector, client: g.client,
      message: `The ${g.connector} grant lapses at ${at(g.expiresAt)}.` }));

function run(r: Rule, c: Ctx): Cause[] {
  switch (r.kind) {
    case "unit-wait": return unitWait(r, c);
    case "failure-rate": return failureRate(r, c);
    case "client-budget": return clientBudget(r, c);
    case "vendor-budget": return vendorBudget(r, c);
    case "vendor-refusing": return refusing(r, c);
    case "grant-lapse": return lapse(r, c);
  }
}

/** Every cause the rules find in this snapshot. */
export function evaluate(s: HealthSnapshot,
  rules: readonly Rule[] = DEFAULT_RULES): Cause[] {
  const c = { s, now: T(s.at) };
  return rules.flatMap((r) => run(r, c));
}
