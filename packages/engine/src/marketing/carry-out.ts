import { z } from "zod";
import {
  MARKETING_ACTION_CLASSES,
  MarketingAction,
  MarketingNeverId,
  MarketingRelease,
  Timestamp,
} from "@payroll/contract";
import type {
  MarketingReleasePerson,
  MarketingStandingUsage,
} from "@payroll/contract";
import { marketingFils, marketingMoneyOf, marketingSpendCheck }
  from "./spend";
import type { MarketingSpendFacts } from "./spend";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import {
  MARKETING_RELEASE_CODES,
  marketingAsksPerson,
  marketingDecideAction,
} from "./release";
import type { MarketingActionRequest, MarketingReleaseCode }
  from "./release";

/** Every reason a stored action may not be carried out now. */
export const MARKETING_CARRY_CODES = [
  ...MARKETING_RELEASE_CODES,
  "action-closed",
  "no-release",
  "release-other-action",
  "release-wrong-hash",
  "release-other-client",
  "release-withdrawn",
  "release-not-a-person",
  "release-wrong-person",
  "release-before-flag",
] as const;
/** A reason a stored action may not be carried out now. */
export type MarketingCarryCode = (typeof MARKETING_CARRY_CODES)[number];

const Flags = z.array(z.strictObject({ id: MarketingNeverId,
  raisedAt: Timestamp }));
const Dates = z.object({ at: Timestamp, withdrawnAt: Timestamp.optional() });

/** A stored action, today's facts, the flags raised and the releases. */
export type MarketingCarryInput = {
  action: MarketingAction;
  /** Today's facts. The platform, item, Arabic flag and amount are the
   * stored action's own. */
  facts: Omit<MarketingActionRequest, "action" | "agent" | "client"
    | "flags" | "platform" | "item" | "arabic" | "amount">;
  flags: readonly { id: MarketingNeverId; raisedAt: string }[];
  releases: readonly MarketingRelease[];
};

/** Allowed by the decision of today, or by a person's release. */
export type MarketingCarryAnswer =
  | { ok: true; via: "decision"; basis: "alone" | "standing" | "protective" }
  | { ok: true; via: "release"; releases: readonly string[] }
  | (MarketingRefusal<MarketingCarryCode>
    & { persons?: readonly MarketingReleasePerson[] });

const OPEN = ["stored", "held", "leased"];
const no = (code: MarketingCarryCode, message: string) =>
  marketingRefuse(code, message);
const time = (t: string) => Date.parse(t);

type Verdict = { ok: true; kind: MarketingReleasePerson }
  | { ok: false; code: MarketingCarryCode };

function judge(raw: MarketingRelease, i: MarketingCarryInput,
  persons: readonly MarketingReleasePerson[]): Verdict {
  const bad = (code: MarketingCarryCode): Verdict => ({ ok: false, code });
  const p = MarketingRelease.safeParse(raw);
  if (!p.success) return bad("release-not-a-person");
  const r = p.data;
  const named = r.actions.find((a) => a.action === i.action.id);
  if (r.client !== i.action.client) return bad("release-other-client");
  if (!named) return bad("release-other-action");
  if (named.payloadHash !== i.action.payload.hash) {
    return bad("release-wrong-hash");
  }
  if (r.withdrawnAt !== undefined) return bad("release-withdrawn");
  if (!persons.includes(r.personKind)) return bad("release-wrong-person");
  const late = i.flags.some((f) => time(r.at) <= time(f.raisedAt));
  return late ? bad("release-before-flag")
    : { ok: true, kind: r.personKind };
}

function byRelease(i: MarketingCarryInput,
  persons: readonly MarketingReleasePerson[]): MarketingCarryAnswer {
  const named = i.releases.filter((r) => (r as MarketingRelease).actions
    ?.some?.((a) => a.action === i.action.id));
  const verdicts = named.map((r) => ({ r, v: judge(r, i, persons) }));
  const good = verdicts.filter((x) => x.v.ok);
  const have = new Set(good.map((x) => x.v.ok && x.v.kind));
  if (persons.every((p) => have.has(p))) {
    return { ok: true, via: "release", releases: good.map((x) => x.r.id) };
  }
  const why = verdicts.find((x) => !x.v.ok)?.v;
  const code = why && !why.ok ? why.code : "no-release";
  return { ...no(code, "No valid person's release names this action."),
    persons };
}

function datesValid(i: MarketingCarryInput): boolean {
  return Flags.safeParse(i.flags).success && i.releases.every((r) =>
    Dates.safeParse(r).success);
}

/** The spend check on a paid action carried out by a person's release. */
function spendRefusal(i: MarketingCarryInput):
  MarketingRefusal<MarketingCarryCode> | null {
  const c = MARKETING_ACTION_CLASSES.find((x) => x.id === i.action.classId);
  const f = i.facts;
  const amount = i.action.amount;
  if (c?.kind !== "paid" || amount === undefined || !f.spend) return null;
  const s = marketingSpendCheck({ ...f.spend, amount, self: i.action.id });
  return s.ok ? null : no(s.code === "above-budget" ? "above-budget"
    : "invalid-request", s.message);
}

/** Decides if one stored action may be carried out now, and on what.
 *
 * It judges one action against the usage and spend facts it is given.
 * The host must judge one action at a time and write that action's
 * amount and count into the record's usage (and its amount into the
 * committed spend) before judging the next; judging several against
 * one snapshot lets each pass the cap alone. Use
 * `marketingMayCarryOutBatch` for several at once. */
export function marketingMayCarryOut(
  input: MarketingCarryInput,
): MarketingCarryAnswer {
  const a = MarketingAction.safeParse(input.action);
  if (!a.success || !datesValid(input)) {
    return no("invalid-request", "The action or a date is not valid.");
  }
  if (!OPEN.includes(a.data.state)) {
    return no("action-closed", "The action is already closed.");
  }
  const own = input.facts.spend && { ...input.facts.spend,
    actions: input.facts.spend.actions.filter((x) => x.id !== a.data.id) };
  const x = a.data;
  const d = marketingDecideAction({
    ...input.facts, ...(own ? { spend: own } : {}),
    ...(x.platform ? { platform: x.platform } : {}),
    ...(x.item ? { item: x.item.id } : {}),
    ...(x.carriesArabic === undefined ? {} : { arabic: x.carriesArabic }),
    ...(x.amount ? { amount: x.amount } : {}),
    action: a.data.classId, agent: a.data.agent,
    client: a.data.client, flags: input.flags.map((f) => f.id),
  });
  if (d.ok) return { ok: true, via: "decision", basis: d.basis };
  if (!marketingAsksPerson(d.code as MarketingReleaseCode)) {
    return no(d.code, d.message);
  }
  const out = byRelease({ ...input, action: a.data }, d.persons ?? ["client"]);
  return out.ok ? spendRefusal(input) ?? out : out;
}

/** What a batch judges: the actions, the usage once and the spend. */
export type MarketingBatchInput = {
  items: readonly (Omit<MarketingCarryInput, "facts"> & {
    facts: Omit<MarketingCarryInput["facts"], "usage" | "spend"> })[];
  usage: readonly MarketingStandingUsage[];
  spend?: MarketingSpendFacts;
};

/** Each action's answer in order, and the usage after the batch. */
export type MarketingBatchAnswer =
  | { ok: true; results: { action: string; answer: MarketingCarryAnswer }[];
    usage: MarketingStandingUsage[] }
  | MarketingRefusal<MarketingCarryCode>;

function bump(u: MarketingStandingUsage, amount: string | undefined,
  day: string): MarketingStandingUsage {
  const days = u.actionsPerDay.filter((d) => d.day !== day);
  const was = u.actionsPerDay.filter((d) => d.day === day)
    .reduce((n, d) => n + d.count, 0);
  return { ...u, amountSpent: marketingMoneyOf(marketingFils(u.amountSpent)
    + marketingFils(amount ?? "0.00")),
  actionsPerDay: [...days, { day, count: was + 1 }] };
}

type Running = { usage: Map<string, MarketingStandingUsage>;
  spend: MarketingSpendFacts | undefined };

/** Adds an allowed action's amount and count to the running totals. */
function record(run: Running, item: MarketingBatchInput["items"][number],
  answer: MarketingCarryAnswer): void {
  const rec = item.facts.record;
  const amount = item.action.amount;
  if (answer.ok && answer.via === "decision" && answer.basis === "standing"
    && rec && run.usage.has(rec.id)) {
    run.usage.set(rec.id, bump(run.usage.get(rec.id)!, amount,
      item.facts.today));
  }
  const paid = MARKETING_ACTION_CLASSES.find((x) =>
    x.id === item.action.classId)?.kind === "paid";
  if (answer.ok && run.spend && paid && amount !== undefined) {
    run.spend = { ...run.spend, actions: [...run.spend.actions, {
      id: item.action.id, amount, state: "stored" as const }] };
  }
}

/** Judges several actions in order from one usage snapshot, adding
 * each allowed action's amount and count to a running usage (per
 * record and per day) and its amount to the committed spend before the
 * next. `spend.actions` must leave out the batch's own actions. */
export function marketingMayCarryOutBatch(
  input: MarketingBatchInput,
): MarketingBatchAnswer {
  const ids = input.items.map((i) => i.action?.id);
  if (new Set(ids).size !== ids.length) {
    return no("invalid-request", "An action appears twice in the batch.");
  }
  const run: Running = { usage: new Map(input.usage.map((u) =>
    [u.record, u])), spend: input.spend && { ...input.spend,
    actions: input.spend.actions.filter((x) => !ids.includes(x.id)) } };
  const results: { action: string; answer: MarketingCarryAnswer }[] = [];
  for (const item of input.items) {
    const rec = item.facts.record;
    const answer = marketingMayCarryOut({ ...item, facts: { ...item.facts,
      ...(rec && run.usage.has(rec.id) ? { usage: run.usage.get(rec.id)! }
        : {}), ...(run.spend ? { spend: run.spend } : {}) } });
    results.push({ action: item.action.id, answer });
    record(run, item, answer);
  }
  return { ok: true, results, usage: [...run.usage.values()] };
}
