import { z } from "zod";
import {
  IsoDate,
  MarketingStandingUsage as UsageShape,
  Money,
  MARKETING_ACTION_CLASSES,
  MARKETING_SCREENS,
  MARKETING_STANDING_RELEASES,
  MarketingPlanApproval,
  MarketingStandingRelease,
  marketingPeriodOf,
  marketingStatedWords,
} from "@payroll/contract";
import type {
  MarketingStandingReleaseId,
  MarketingStandingUsage,
} from "@payroll/contract";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import { marketingFilsOf, marketingMoneyFrom } from "./spend";

/** Every reason a plan's standing releases cannot be made. */
export const MARKETING_PLAN_CODES = [
  "invalid-request",
  "usage-missing",
] as const;
/** A reason a plan's standing releases cannot be made. */
export type MarketingPlanCode = (typeof MARKETING_PLAN_CODES)[number];

/** Every reason one standing release is not created. */
export const MARKETING_SKIP_CODES = [
  "level-too-low",
  "replies-not-agents",
  "base-document-missing",
  "no-boosting-budget",
  "period-over",
  "record-invalid",
] as const;
/** A reason one standing release is not created. */
export type MarketingSkipCode = (typeof MARKETING_SKIP_CODES)[number];

const Level = z.union([z.literal(0), z.literal(1), z.literal(2)]);
const PlanDoor = z.object({
  approval: MarketingPlanApproval,
  replies: z.enum(["client", "agents"]).nullable(),
  level: Level,
  stated: z.record(z.string(), z.record(z.string(), z.string())).optional(),
  releasedBy: z.object({ name: z.string(), role: z.string() }).optional(),
  releasedOn: IsoDate,
  existing: z.array(z.object({ id: z.string() })).optional(),
  spent: z.record(z.string(), Money).optional(),
});
const SwitchDoor = z.object({
  plan: PlanDoor.omit({ level: true, releasedOn: true }),
  from: Level,
  to: Level,
  today: IsoDate,
  records: z.array(MarketingStandingRelease),
  usage: z.array(UsageShape).optional(),
});

/** What a plan approval creates: the approval, the setting, the level. */
export type MarketingPlanStandingInput = {
  approval: MarketingPlanApproval;
  replies: "client" | "agents" | null;
  level: 0 | 1 | 2;
  /** The words each kind states, from the released documents. */
  stated?: Partial<Record<MarketingStandingReleaseId,
    Record<string, string>>>;
  /** Who made the release and when: the approval's own by default. */
  releasedBy?: { name: string; role: string };
  /** The client's local date of the release, from the host. */
  releasedOn: string;
  /** Records already held for the client: a new id never reuses one. */
  existing?: readonly { id: string }[];
  /** Money already spent this period under a kind, taken off its cap. */
  spent?: Partial<Record<MarketingStandingReleaseId, string>>;
};

/** One release not created, and why. */
export type MarketingSkipped = {
  kind: MarketingStandingReleaseId;
  code: MarketingSkipCode;
  message: string;
};

/** The records to create, and for each release not created, why.
 *
 * Each paid record carries the whole boosting budget as its budget
 * limit, so three paid records may each hold 500.00 against one
 * 500.00 budget. That is acceptable only because every paid decision
 * also passes the shared spend check against the period's boosting
 * budget and what is committed; the record's own cap alone is not the
 * guard. */
export type MarketingPlanStandingAnswer =
  | { ok: true; create: MarketingStandingRelease[];
    skipped: MarketingSkipped[] }
  | MarketingRefusal<MarketingPlanCode>;

const isPaid = (kind: string) => MARKETING_ACTION_CLASSES
  .some((c) => c.kind === "paid" && c.standing === kind);

/** The first and last day of a period (its key). A key that is no
 * period gives an empty span, so nothing is dated into it. */
function spanOf(period: string): { first: string; last: string } {
  const p = marketingPeriodOf(period);
  return p ? { first: p.start, last: p.end }
    : { first: "9999-12-31", last: "0000-01-01" };
}

function recordId(i: MarketingPlanStandingInput, kind: string): string {
  const a = i.approval;
  const tail = `-${a.period}-${kind}`;
  const base = `${a.client.slice(0, 60 - tail.length)}${tail}`
    .replace(/^-+/, "");
  const used = (i.existing ?? []).filter((e) => e.id.startsWith(base));
  return used.length === 0 ? base : `${base}-l${i.level}-${used.length + 1}`;
}

function build(i: MarketingPlanStandingInput, kind: string, ver: number,
  dates: { start: string; end: string; on: string }) {
  const k = MARKETING_STANDING_RELEASES.find((s) => s.id === kind)!;
  const a = i.approval;
  const states: Record<string, string> = {};
  for (const w of marketingStatedWords(k.id)) {
    states[w] = i.stated?.[k.id]?.[w]
      ?? `As stated in ${k.basedOn} version ${ver}.`;
  }
  const left = marketingFilsOf(a.budgets.boostingAndOthers)
    - marketingFilsOf(i.spent?.[k.id] ?? "0.00");
  return {
    id: recordId(i, k.id), kind: k.id, client: a.client,
    owner: k.owner, basedOn: { artifact: k.basedOn!, version: ver },
    states,
    ...(isPaid(k.id) ? { limits: { budgetCap: marketingMoneyFrom(
      Math.max(0, left)) } } : {}),
    level: i.level as 1 | 2, start: dates.start, end: dates.end,
    releasedBy: i.releasedBy ?? { name: a.approvedBy.name,
      role: a.approvedBy.role },
    releasedOn: dates.on, status: "active" as const,
  };
}

function skip(i: MarketingPlanStandingInput, kind: string, over: boolean):
  MarketingSkipped | null {
  const k = MARKETING_STANDING_RELEASES.find((s) => s.id === kind)!;
  const why = (code: MarketingSkipCode, message: string) =>
    ({ kind: k.id, code, message });
  const a = i.approval;
  if (over) return why("period-over", "The period has ended.");
  if (k.fromLevel > i.level) {
    return why("level-too-low", `${k.name} starts at level ${k.fromLevel}.`);
  }
  if (k.id === "reply-rules" && i.replies !== "agents") {
    return why("replies-not-agents", "The client handles the replies.");
  }
  if (!a.documents.some((d) => d.artifact === k.basedOn)) {
    return why("base-document-missing",
      `The plan does not hold a ${k.basedOn}.`);
  }
  return isPaid(k.id) && marketingFilsOf(a.budgets.boostingAndOthers) === 0
    ? why("no-boosting-budget", "The boosting budget is zero.") : null;
}

/** The standing releases a plan approval creates, and those it does not.
 * The whole input is parsed first (`invalid-request`). Each paid record
 * carries the whole boosting budget as its cap: three of 500.00 against
 * one 500.00 budget is safe only because every paid decision also
 * passes the shared spend check. */
export function marketingStandingFromPlan(
  input: MarketingPlanStandingInput,
): MarketingPlanStandingAnswer {
  const p = PlanDoor.safeParse(input);
  if (!p.success) {
    return marketingRefuse("invalid-request", "The plan is not valid.");
  }
  const approval = p.data.approval;
  input = p.data as unknown as MarketingPlanStandingInput;
  const on = input.releasedOn;
  const { first, last } = spanOf(approval.period);
  const dates = { start: on > first ? on : first, end: last, on };
  const create: MarketingStandingRelease[] = [];
  const skipped: MarketingSkipped[] = [];
  for (const kind of MARKETING_SCREENS.plan.standing) {
    const why = skip({ ...input, approval }, kind, dates.start > dates.end);
    const ref = approval.documents.find((d) => d.artifact
      === MARKETING_STANDING_RELEASES.find((s) => s.id === kind)?.basedOn);
    if (why || !ref) {
      if (why) skipped.push(why);
      continue;
    }
    const rec = build({ ...input, approval }, kind, ref.version, dates);
    const ok = MarketingStandingRelease.safeParse(rec);
    if (ok.success) create.push(ok.data);
    else skipped.push({ kind, code: "record-invalid",
      message: "The record would not be valid." });
  }
  return { ok: true, create, skipped };
}

/** The level changed: which records end, which are issued again. */
export type MarketingSwitchInput = {
  plan: Omit<MarketingPlanStandingInput, "level" | "releasedOn">;
  from: 0 | 1 | 2;
  to: 0 | 1 | 2;
  today: string;
  records: readonly MarketingStandingRelease[];
  usage?: readonly MarketingStandingUsage[];
};

/** Records that end, and records issued again at the new level. */
export type MarketingSwitchAnswer =
  | { ok: true; end: string[]; issue: MarketingStandingRelease[];
    skipped: MarketingSkipped[] }
  | MarketingRefusal<MarketingPlanCode>;

function ended(r: MarketingStandingRelease, to: 0 | 1 | 2): boolean {
  return r.status === "active" && r.level > to;
}

function periodPaid(records: readonly MarketingStandingRelease[],
  client: string, period: string): MarketingStandingRelease[] {
  const { first, last } = spanOf(period);
  return records.filter((r) => r.client === client && isPaid(r.kind)
    && r.start <= last && r.end >= first);
}

/** The money spent this period under each paid kind, from the usage of
 * every paid record of the period, ended or active; null when the
 * usage of any of them is not given. */
function carried(i: z.infer<typeof SwitchDoor>, need: string[]):
  Record<string, string> | null {
  const a = i.plan.approval;
  const spent: Record<string, string> = { ...i.plan.spent };
  for (const r of periodPaid(i.records, a.client, a.period)) {
    const u = (i.usage ?? []).find((x) => x.record === r.id
      && x.client === r.client && x.period === a.period);
    if (!u) {
      if (need.includes(r.kind) || need.includes("*")) return null;
      continue;
    }
    spent[r.kind] = marketingMoneyFrom(marketingFilsOf(
      spent[r.kind] ?? "0.00") + marketingFilsOf(u.amountSpent));
  }
  return spent;
}

/** When the level changes: ends what is too high, issues what is new.
 * The whole input is parsed first (`invalid-request`). The caller
 * passes the usage of EVERY paid record of the period, ended or
 * active; one that is missing is refused (`usage-missing`), so money
 * already spent is never reset by a second switch. When the level is
 * unchanged only the active records above it end. */
export function marketingOnSwitch(
  input: MarketingSwitchInput,
): MarketingSwitchAnswer {
  const d = SwitchDoor.safeParse(input);
  if (!d.success) {
    return marketingRefuse("invalid-request", "The input is not valid.");
  }
  const { records, to, today, plan } = d.data;
  const end = records.filter((r) => ended(r, to)).map((r) => r.id);
  const issuing = to > 0 && d.data.from !== to;
  const need = issuing ? ["*"] : records.filter((r) => ended(r, to))
    .map((r) => r.kind);
  const spent = carried(d.data, need);
  if (!spent) {
    return marketingRefuse("usage-missing",
      "What was spent under a paid record of the period is not given.");
  }
  if (!issuing) return { ok: true, end, issue: [], skipped: [] };
  const kept = records.filter((r) => r.status === "active" && r.level <= to
    && r.client === plan.approval.client && r.start <= today
    && r.end >= today);
  const made = marketingStandingFromPlan({ ...plan, level: to,
    releasedOn: today, spent, existing: records } as never);
  if (!made.ok) return made;
  return { ok: true, end, skipped: made.skipped, issue: made.create
    .filter((r) => !kept.some((k) => k.kind === r.kind)) };
}
