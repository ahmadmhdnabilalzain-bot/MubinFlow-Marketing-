import { z } from "zod";
import {
  MARKETING_ACTION_CLASSES,
  MarketingAction,
  MarketingNeverId,
  MarketingRelease,
  MarketingStandingUsage as UsageShape,
  Timestamp,
} from "@payroll/contract";
import type {
  MarketingReleasePerson,
  MarketingStandingUsage,
} from "@payroll/contract";
import {
  marketingFilsOf,
  marketingMoneyFrom,
  marketingSpendAdds,
  marketingSpendCheck,
} from "./spend";
import { MarketingSpendFactsShape } from "./spend";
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
/** What a release must look like to be judged at all: its dates are
 * real; whether its signer is a person is judged release by release. */
const ReleaseDoor = z.looseObject({
  id: z.string(),
  client: z.string(),
  at: Timestamp,
  withdrawnAt: Timestamp.optional(),
  personKind: z.string(),
  by: z.looseObject({ role: z.string() }),
  actions: z.array(z.looseObject({ action: z.string(),
    payloadHash: z.string() })),
});
const CarryDoor = z.object({
  action: MarketingAction,
  facts: z.looseObject({}),
  flags: Flags,
  releases: z.array(ReleaseDoor),
});
const SpendOptional = MarketingSpendFactsShape.optional();

/** A stored action, today's facts, the flags raised and the releases. */
export type MarketingCarryInput = {
  action: MarketingAction;
  /** Today's facts. The platform, item, Arabic flag and amount are the
   * stored action's own. */
  facts: Omit<MarketingActionRequest, "action" | "agent" | "client"
    | "flags" | "platform" | "item" | "arabic" | "amount"
    | "clientReleasedPiece">;
  flags: readonly { id: MarketingNeverId; raisedAt: string }[];
  releases: readonly MarketingRelease[];
};

/** Allowed by the decision of today, or by a person's release. */
export type MarketingCarryAnswer =
  | { ok: true; via: "decision"; basis: "alone" | "standing" | "protective" }
  | { ok: true; via: "release"; releases: readonly string[] }
  | { ok: true; via: "silence"; hours: number }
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

/** The spend check on a paid action carried out by a person's release. */
function spendRefusal(a: MarketingAction,
  spend: MarketingSpendFacts | undefined):
  MarketingRefusal<MarketingCarryCode> | null {
  const c = MARKETING_ACTION_CLASSES.find((x) => x.id === a.classId);
  if (c?.kind !== "paid") return null;
  if (spend === undefined) {
    return no("invalid-request", "A paid action needs the spend facts.");
  }
  const s = marketingSpendCheck({ ...spend, action: a });
  return s.ok ? null : no(s.code === "above-budget" ? "above-budget"
    : "invalid-request", s.message);
}

/** True when a client's release, not withdrawn, names the piece the
 * action's item points to. "Names the piece" means a release entry
 * whose `action` equals the piece id. For a piece the client already
 * released under another action, the host must pass a release entry
 * naming that piece; without it the rule asks the client again (fail
 * closed). */
function pieceReleased(a: MarketingAction,
  releases: readonly unknown[]): boolean {
  const piece = a.item?.type === "piece" ? a.item.id : undefined;
  return piece !== undefined && releases.some((raw) => {
    const r = MarketingRelease.safeParse(raw);
    return r.success && r.data.personKind === "client"
      && r.data.by.role === "client-owner" && r.data.client === a.client
      && r.data.withdrawnAt === undefined
      && r.data.actions.some((x) => x.action === piece);
  });
}

const bad = (m: string) => no("invalid-request", m);
const isPaid = (a: MarketingAction) => MARKETING_ACTION_CLASSES
  .find((c) => c.id === a.classId)?.kind === "paid";

/** Decides if one stored action may be carried out now, and on what.
 *
 * The whole input is parsed first; anything malformed, spend facts of
 * a paid action included, is `invalid-request`. It judges one action
 * against the usage and spend facts it is given. The host must judge
 * one action at a time and write that action's amount and count into
 * the record's usage (and its amount into the committed spend) before
 * judging the next; judging several against one snapshot lets each
 * pass the cap alone. Use `marketingMayCarryOutBatch` for several. */
export function marketingMayCarryOut(
  input: MarketingCarryInput,
): MarketingCarryAnswer {
  const d = CarryDoor.safeParse(input);
  const sp = d.success ? SpendOptional.safeParse(d.data.facts.spend)
    : undefined;
  if (!d.success || !sp?.success) return bad("The input is not valid.");
  const x = d.data.action;
  if (!OPEN.includes(x.state)) {
    return no("action-closed", "The action is already closed.");
  }
  const own = sp.data && { ...sp.data,
    actions: sp.data.actions.filter((y) => y.id !== x.id) };
  // The money a paid action adds, by the one rule the spend check uses.
  const adds = sp.data && isPaid(x) ? marketingSpendAdds({ action: x,
    campaigns: sp.data.campaigns, actions: sp.data.actions }) : x.amount;
  const request = {
    ...d.data.facts, ...(own ? { spend: own } : {}),
    ...(x.platform ? { platform: x.platform } : {}),
    ...(x.item ? { item: x.item.id } : {}),
    ...(x.carriesArabic === undefined ? {} : { arabic: x.carriesArabic }),
    ...(adds ? { amount: adds } : {}),
    clientReleasedPiece: pieceReleased(x, d.data.releases),
    payloadType: x.payload.type,
    action: x.classId, agent: x.agent, client: x.client,
    flags: d.data.flags.map((f) => f.id),
  } as unknown as MarketingActionRequest;
  const dec = marketingDecideAction(request);
  if (dec.ok) return { ok: true, via: "decision", basis: dec.basis };
  if (!marketingAsksPerson(dec.code as MarketingReleaseCode)) {
    return no(dec.code, dec.message);
  }
  const out = byRelease({ action: x, facts: input.facts,
    flags: d.data.flags, releases: d.data.releases as never },
  dec.persons ?? ["client"]);
  if (!out.ok && viaSilence(x, out) && silenceAnswers(request)) {
    return { ok: true, via: "silence", hours: (x.allowedBy as
      { hours: number }).hours };
  }
  return out.ok ? spendRefusal(x, sp.data) ?? out : out;
}

/** The client's silence rule allowed this action, and the engine's one
 * objection is that the client has not released it. */
function viaSilence(x: MarketingAction, o: MarketingCarryAnswer): boolean {
  const persons = !o.ok && "persons" in o ? o.persons : undefined;
  return x.allowedBy.by === "silence-rule" && !o.ok
    && o.code === "no-release" && persons?.length === 1
    && persons[0] === "client";
}

/** Reasons a person was asked for that silence cannot stand in for. */
const NOT_BY_SILENCE: readonly MarketingReleaseCode[] = [
  "flagged", "platform-hold", "attention-hold", "total-not-enforced",
];

/** True when nothing but the client's sight of the piece is asked for:
 * the client was shown it (Arabic included) and let it pass. */
function silenceAnswers(r: MarketingActionRequest): boolean {
  const d = marketingDecideAction({ ...r, clientReleasedPiece: true });
  return d.ok || !NOT_BY_SILENCE.includes(d.code);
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

const BatchDoor = z.object({
  items: z.array(CarryDoor),
  usage: z.array(UsageShape),
  spend: SpendOptional,
});

function bump(u: MarketingStandingUsage, amount: string | undefined,
  day: string): MarketingStandingUsage {
  const days = u.actionsPerDay.filter((d) => d.day !== day);
  const was = u.actionsPerDay.filter((d) => d.day === day)
    .reduce((n, d) => n + d.count, 0);
  return { ...u, amountSpent: marketingMoneyFrom(marketingFilsOf(
    u.amountSpent) + marketingFilsOf(amount ?? "0.00")),
  actionsPerDay: [...days, { day, count: was + 1 }] };
}

type Running = { usage: Map<string, MarketingStandingUsage>;
  spend: MarketingSpendFacts | undefined;
  own: Map<string, MarketingSpendFacts["actions"][number]> };
type Item = z.infer<typeof CarryDoor>;

/** Adds an allowed action's money and count to the running totals: its
 * entry in the facts, or the action itself, joins the open actions. */
function record(run: Running, item: Item, answer: MarketingCarryAnswer) {
  const rec = (item.facts as { record?: { id: string } }).record;
  const today = (item.facts as { today: string }).today;
  const a = item.action;
  const adds = run.spend && isPaid(a) ? marketingSpendAdds({ action: a,
    campaigns: run.spend.campaigns, actions: run.own.size === 0 ? []
      : [...run.own.values()] }) : a.amount;
  if (answer.ok && answer.via === "decision" && answer.basis === "standing"
    && rec && run.usage.has(rec.id)) {
    run.usage.set(rec.id, bump(run.usage.get(rec.id)!, adds ?? undefined,
      today));
  }
  if (answer.ok && run.spend && isPaid(a)) {
    const mine = run.own.get(a.id) ?? { ...a, amount: a.amount };
    run.spend = { ...run.spend, actions: [...run.spend.actions,
      { ...mine, state: "stored" as const }] };
  }
}

/** Judges several actions in order from one usage snapshot, adding
 * each allowed action's amount and count to a running usage (per
 * record and per day) and its amount to the committed spend before the
 * next. `spend.actions` must leave out the batch's own actions. The
 * whole input is parsed first: one bad item, date or fact refuses the
 * whole batch (`invalid-request`). */
export function marketingMayCarryOutBatch(
  input: MarketingBatchInput,
): MarketingBatchAnswer {
  const d = BatchDoor.safeParse(input);
  if (!d.success) return bad("The batch is not valid.");
  const ids = d.data.items.map((i) => i.action.id);
  if (new Set(ids).size !== ids.length) {
    return bad("An action appears twice in the batch.");
  }
  const run: Running = { usage: new Map(d.data.usage.map((u) =>
    [u.record, u])), spend: d.data.spend && { ...d.data.spend,
    actions: d.data.spend.actions.filter((x) => !ids.includes(x.id)) },
    own: new Map((d.data.spend?.actions ?? []).filter((x) =>
      ids.includes(x.id)).map((x) => [x.id, x])) };
  const results: { action: string; answer: MarketingCarryAnswer }[] = [];
  for (const item of d.data.items) {
    const rec = (item.facts as { record?: { id: string } }).record;
    const mine = run.own.get(item.action.id);
    const spend = run.spend && { ...run.spend, actions: [
      ...run.spend.actions, ...(mine ? [mine] : [])] };
    const answer = marketingMayCarryOut({ ...item, facts: { ...item.facts,
      ...(rec && run.usage.has(rec.id) ? { usage: run.usage.get(rec.id)! }
        : {}), ...(spend ? { spend } : {}) } } as never);
    results.push({ action: item.action.id, answer });
    record(run, item, answer);
  }
  return { ok: true, results, usage: [...run.usage.values()] };
}
