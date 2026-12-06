import {
  MARKETING_ACTION_CLASSES,
  MARKETING_SCREENS,
  MARKETING_STANDING_RELEASES,
  MarketingPlanApproval,
  MarketingStandingRelease,
  marketingStatedWords,
} from "@payroll/contract";
import type {
  MarketingStandingReleaseId,
  MarketingStandingUsage,
} from "@payroll/contract";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import { marketingFils, marketingMoneyOf } from "./spend";

/** Every reason a plan's standing releases cannot be made. */
export const MARKETING_PLAN_CODES = ["invalid-request"] as const;
/** A reason a plan's standing releases cannot be made. */
export type MarketingPlanCode = (typeof MARKETING_PLAN_CODES)[number];

/** Every reason one standing release is not created. */
export const MARKETING_SKIP_CODES = [
  "level-too-low",
  "replies-not-agents",
  "base-document-missing",
  "no-boosting-budget",
  "period-over",
] as const;
/** A reason one standing release is not created. */
export type MarketingSkipCode = (typeof MARKETING_SKIP_CODES)[number];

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
  releasedOn?: string;
  /** Money already spent this period under a kind, taken off its cap. */
  spent?: Partial<Record<MarketingStandingReleaseId, string>>;
};

/** One release not created, and why. */
export type MarketingSkipped = {
  kind: MarketingStandingReleaseId;
  code: MarketingSkipCode;
  message: string;
};

/** The records to create, and for each release not created, why. */
export type MarketingPlanStandingAnswer =
  | { ok: true; create: MarketingStandingRelease[];
    skipped: MarketingSkipped[] }
  | MarketingRefusal<MarketingPlanCode>;

const isPaid = (kind: string) => MARKETING_ACTION_CLASSES
  .some((c) => c.kind === "paid" && c.standing === kind);

function lastDay(period: string): string {
  const [y, m] = period.split("-").map(Number) as [number, number];
  return `${period}-${String(new Date(Date.UTC(y, m, 0)).getUTCDate())}`;
}

function recordId(kind: string, client: string, period: string): string {
  const tail = `-${period}-${kind}`;
  return `${client.slice(0, 80 - tail.length)}${tail}`.replace(/^-+/, "");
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
  const left = marketingFils(a.budgets.boostingAndOthers)
    - marketingFils(i.spent?.[k.id] ?? "0.00");
  return {
    id: recordId(k.id, a.client, a.period), kind: k.id, client: a.client,
    owner: k.owner, basedOn: { artifact: k.basedOn!, version: ver },
    states,
    ...(isPaid(k.id) ? { limits: { budgetCap: marketingMoneyOf(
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
  return isPaid(k.id) && marketingFils(a.budgets.boostingAndOthers) === 0
    ? why("no-boosting-budget", "The boosting budget is zero.") : null;
}

/** The standing releases a plan approval creates, and those it does not. */
export function marketingStandingFromPlan(
  input: MarketingPlanStandingInput,
): MarketingPlanStandingAnswer {
  const p = MarketingPlanApproval.safeParse(input.approval);
  if (!p.success || ![0, 1, 2].includes(input.level)) {
    return marketingRefuse("invalid-request", "The plan is not valid.");
  }
  const approval = p.data;
  const on = input.releasedOn ?? approval.approvedAt.slice(0, 10);
  const first = `${approval.period}-01`;
  const dates = { start: on > first ? on : first,
    end: lastDay(approval.period), on };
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
    else skipped.push({ kind, code: "period-over",
      message: "The record would not be valid." });
  }
  return { ok: true, create, skipped };
}

/** The level changed: which records end, which are issued again. */
export type MarketingSwitchInput = {
  plan: Omit<MarketingPlanStandingInput, "level">;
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

/** When the level changes: ends what is too high, issues what is new. */
export function marketingOnSwitch(
  input: MarketingSwitchInput,
): MarketingSwitchAnswer {
  const { records, to, today, plan } = input;
  const end = records.filter((r) => ended(r, to)).map((r) => r.id);
  if (to === 0 || input.from === to) {
    return { ok: true, end: input.from === to ? [] : end, issue: [],
      skipped: [] };
  }
  const gone = records.filter((r) => ended(r, to));
  const kept = records.filter((r) => r.status === "active" && r.level <= to
    && r.client === plan.approval.client && r.start <= today
    && r.end >= today);
  const spent: Record<string, string> = { ...plan.spent };
  for (const g of gone) {
    const u = (input.usage ?? []).find((x) => x.record === g.id);
    if (u) spent[g.kind] = marketingMoneyOf(marketingFils(
      spent[g.kind] ?? "0.00") + marketingFils(u.amountSpent));
  }
  const made = marketingStandingFromPlan({ ...plan, level: to,
    releasedOn: today, spent });
  if (!made.ok) return made;
  return { ok: true, end, skipped: made.skipped, issue: made.create
    .filter((r) => !kept.some((k) => k.kind === r.kind)) };
}
