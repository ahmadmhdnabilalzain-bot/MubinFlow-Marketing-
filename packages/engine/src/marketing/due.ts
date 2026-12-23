import { z } from "zod";
import {
  IsoDate,
  MARKETING_ACTION_CLASSES,
  MarketingAction,
  MarketingClientId,
  MarketingConnectionState,
  MarketingPlatformId,
  MarketingStandingUsage,
  Money,
  Timestamp,
  marketingPeriodHas,
} from "@payroll/contract";
import { marketingRefuse } from "./common";
import { marketingIsReplying } from "./release";
import type { MarketingRefusal } from "./common";
import {
  MarketingSpendFactsShape,
  marketingSpendAdds,
  marketingFilsOf,
  marketingMoneyFrom,
  marketingSpendCheck,
} from "./spend";
import type { MarketingSpendFacts } from "./spend";

/** Every reason the due list cannot be made. */
export const MARKETING_DUE_CODES = ["invalid-request"] as const;
/** A reason the due list cannot be made. */
export type MarketingDueCode = (typeof MARKETING_DUE_CODES)[number];

/** Every reason a due action is held back. */
export const MARKETING_HELD_CODES = [
  "connection-not-linked",
  "no-limit-known",
  "daily-limit",
  "shared-quota",
  "replies-not-agents",
  "record-limit",
  "usage-wrong-period",
  "above-budget",
] as const;
/** A reason a due action is held back. */
export type MarketingHeldCode = (typeof MARKETING_HELD_CODES)[number];

const Limits = z.strictObject({
  id: z.string().min(1),
  client: MarketingClientId,
  budgetCap: Money.optional(),
  perActionCap: Money.optional(),
  perDay: z.number().int().min(1).optional(),
});
const Input = z.strictObject({
  now: Timestamp,
  today: IsoDate,
  actions: z.array(MarketingAction),
  records: z.array(Limits).optional(),
  connections: z.array(z.strictObject({
    client: MarketingClientId,
    platform: MarketingPlatformId,
    state: MarketingConnectionState,
  })),
  daily: z.array(z.strictObject({
    client: MarketingClientId,
    platform: MarketingPlatformId,
    limit: z.number().int().min(0),
    doneToday: z.number().int().min(0),
  })),
  shared: z.array(z.strictObject({
    platform: MarketingPlatformId,
    remaining: z.number().int().min(0),
  })),
  replies: z.array(z.strictObject({
    client: MarketingClientId,
    replies: z.enum(["client", "agents"]).nullable(),
  })).optional(),
  lastServed: z.array(z.strictObject({
    client: MarketingClientId,
    at: Timestamp,
  })),
  usage: z.array(MarketingStandingUsage).optional(),
  spend: MarketingSpendFactsShape.optional(),
});

/** The time, the stored actions and the limits the host knows.
 *
 * `today` is the client's local date (the Gulf date for the product's
 * clients), never the UTC date of `now`: the daily limits and the
 * record usage are of that day. `now` only decides what is due.
 *
 * `replies` is each client's setting; a reply or a moderation is held
 * (`replies-not-agents`) unless it is `agents`, a client with no row
 * counting as not chosen.
 *
 * `daily` has one row per client and platform: a platform action with
 * no row is held (`no-limit-known`), never unlimited. `lastServed`
 * is when each client last had an action carried out; when the shared
 * quota cannot serve everyone, clients are served in rotation, the
 * least recently served first. An action with an `amount` is judged
 * against `spend` and, when it was allowed by a standing release, the
 * limits in `records` for that record, against `usage` taken once and
 * kept running: each action taken adds its amount and count to the
 * record's usage and its amount to the committed spend before the next
 * is judged. `spend.actions` leaves out the actions listed. */
export type MarketingDueInput = z.input<typeof Input>;

/** The actions to carry out now, in order, and those held with why. */
export type MarketingDueAnswer =
  | { ok: true; now: string[];
    held: { action: string; code: MarketingHeldCode; message: string }[] }
  | MarketingRefusal<MarketingDueCode>;

type Parsed = z.infer<typeof Input>;
type Action = z.infer<typeof MarketingAction>;
type Item = { action: Action; platform: Action["platform"];
  amount: Action["amount"]; record: z.infer<typeof Limits> | undefined;
  newTotal?: string | undefined };
const MESSAGES: Record<MarketingHeldCode, string> = {
  "connection-not-linked": "The platform is not linked: link it again.",
  "no-limit-known": "The platform's daily limit is not known.",
  "daily-limit": "The platform's limit for the day is reached.",
  "shared-quota": "The shared quota is used up for now.",
  "replies-not-agents": "The client handles replies: none is sent.",
  "record-limit": "A limit of the standing release is reached.",
  "usage-wrong-period": "The usage given is of another period.",
  "above-budget": "The boosting budget would be passed.",
};
const time = (t: string) => Date.parse(t);
const byDue = (a: Item, b: Item) => time(a.action.dueAt) - time(b.action.dueAt)
  || a.action.id.localeCompare(b.action.id);

/** Clients in rotation, least recently served first, then each queue. */
function turns(items: Item[], last: Parsed["lastServed"]): Item[] {
  const by = new Map<string, Item[]>();
  for (const it of [...items].sort(byDue)) {
    by.set(it.action.client, [...(by.get(it.action.client) ?? []), it]);
  }
  const served = (c: string) => Math.max(-1, ...last.filter((l) =>
    l.client === c).map((l) => time(l.at)));
  const order = [...by.entries()].sort((a, b) => served(a[0]) - served(b[0])
    || byDue(a[1][0]!, b[1][0]!)).map((e) => e[1]);
  const out: Item[] = [];
  for (let round = 0; out.length < items.length; round++) {
    for (const queue of order) {
      const it = queue[round];
      if (it) out.push(it);
    }
  }
  return out;
}

/** What the action adds to the spend, by the spend check's own rule. */
const addsOf = (a: Action, spend: Parsed["spend"]): string | undefined =>
  spend === undefined ? a.amount : marketingSpendAdds({ action: a,
    campaigns: spend.campaigns, actions: spend.actions }) ?? a.amount;

type Running = { used: Map<string, number>; shared: Map<string, number>;
  usage: Map<string, z.infer<typeof MarketingStandingUsage>>;
  spend?: MarketingSpendFacts };

function replyBlock(p: Parsed, it: Item): MarketingHeldCode | null {
  const a = it.action;
  if (!marketingIsReplying(a.classId, a.payload.type)) return null;
  const set = p.replies?.find((r) => r.client === a.client)?.replies;
  return set === "agents" ? null : "replies-not-agents";
}

function platformBlock(p: Parsed, it: Item, run: Running):
  MarketingHeldCode | null {
  const { platform } = it;
  if (!platform) return null;
  const c = it.action.client;
  const link = p.connections.find((x) => x.client === c
    && x.platform === platform);
  if (link?.state !== "linked") return "connection-not-linked";
  const day = p.daily.find((x) => x.client === c && x.platform === platform);
  if (!day) return "no-limit-known";
  if (day.doneToday + (run.used.get(`${c}/${platform}`) ?? 0) >= day.limit) {
    return "daily-limit";
  }
  return run.shared.has(platform) && run.shared.get(platform)! < 1
    ? "shared-quota" : null;
}

function recordBlock(it: Item, today: string, run: Running):
  MarketingHeldCode | null {
  const rec = it.record;
  if (!rec) {
    return it.action.allowedBy.by === "standing" ? "record-limit" : null;
  }
  const u = run.usage.get(rec.id);
  const fils = marketingFilsOf(it.amount ?? "0.00");
  const spent = u ? marketingFilsOf(u.amountSpent) : 0;
  const count = (u?.actionsPerDay ?? []).filter((d) => d.day === today)
    .reduce((n, d) => n + d.count, 0);
  const noUsage = !u || u.record !== rec.id || u.client !== rec.client;
  if (u && !marketingPeriodHas(u.period, today)) {
    return "usage-wrong-period";
  }
  const over = (cap?: string, n = fils) => cap !== undefined
    && n > marketingFilsOf(cap);
  const bad = (rec.budgetCap !== undefined || rec.perDay !== undefined)
    && noUsage;
  return bad || over(rec.perActionCap) || over(rec.budgetCap, spent + fils)
    || (rec.perDay !== undefined && count + 1 > rec.perDay)
    ? "record-limit" : null;
}

function budgetBlock(it: Item, run: Running): MarketingHeldCode | null {
  if (it.amount === undefined || !run.spend) return null;
  const action = { ...it.action, ...(it.newTotal
    ? { newTotal: it.newTotal } : {}) };
  return marketingSpendCheck({ ...run.spend, action }).ok
    ? null : "above-budget";
}

function accept(it: Item, today: string, run: Running) {
  if (it.platform) {
    const key = `${it.action.client}/${it.platform}`;
    run.used.set(key, (run.used.get(key) ?? 0) + 1);
    if (run.shared.has(it.platform)) {
      run.shared.set(it.platform, run.shared.get(it.platform)! - 1);
    }
  }
  const u = it.record && run.usage.get(it.record.id);
  if (u) {
    const was = u.actionsPerDay.filter((d) => d.day === today)
      .reduce((n, d) => n + d.count, 0);
    run.usage.set(u.record, { ...u, amountSpent: marketingMoneyFrom(
      marketingFilsOf(u.amountSpent) + marketingFilsOf(it.amount ?? "0.00")),
    actionsPerDay: [...u.actionsPerDay.filter((d) => d.day !== today),
      { day: today, count: was + 1 }] });
  }
  if (run.spend && it.amount !== undefined) {
    run.spend = { ...run.spend, actions: [...run.spend.actions, {
      ...it.action, ...(it.newTotal ? { newTotal: it.newTotal } : {}),
      state: "stored" as const }] };
  }
}

/** Which stored actions are due now, within the limits, shared fairly. */
export function marketingDue(input: MarketingDueInput): MarketingDueAnswer {
  const r = Input.safeParse(input);
  const bad = (m: string) => marketingRefuse("invalid-request" as const, m);
  if (!r.success) return bad("The request is not valid.");
  const p = r.data;
  const ids = p.actions.map((a) => a.id);
  if (new Set(ids).size !== ids.length) {
    return bad("An action is listed twice.");
  }
  const spend = p.spend;
  const paid = p.actions.some((a) => a.amount !== undefined
    || MARKETING_ACTION_CLASSES.find((c) => c.id === a.classId)?.kind
    === "paid");
  if (paid && !spend) return bad("A paid action needs the spend facts.");
  const run: Running = { used: new Map(),
    shared: new Map(p.shared.map((s) => [s.platform, s.remaining])),
    usage: new Map((p.usage ?? []).map((u) => [u.record, u])),
    ...(spend ? { spend: { ...spend, actions: spend.actions
      .filter((x) => !ids.includes(x.id)) } } : {}) };
  const today = p.today;
  const take: Item[] = [];
  const held: Extract<MarketingDueAnswer, { ok: true }>["held"] = [];
  const due: Item[] = p.actions.filter((a) => a.state === "stored"
    && time(a.dueAt) <= time(p.now)).map((a) => ({ action: a,
    platform: a.platform, amount: addsOf(a, spend),
    newTotal: p.spend?.actions.find((x) => x.id === a.id)?.newTotal,
    record: a.allowedBy.by
      === "standing" ? p.records?.find((r) => r.id
        === (a.allowedBy as { record: string }).record
        && r.client === a.client) : undefined }));
  for (const it of turns(due, p.lastServed)) {
    const why = replyBlock(p, it) ?? platformBlock(p, it, run)
      ?? recordBlock(it, today, run)
      ?? budgetBlock(it, run);
    if (why) {
      held.push({ action: it.action.id, code: why, message: MESSAGES[why] });
    } else {
      take.push(it);
      accept(it, today, run);
    }
  }
  return { ok: true, now: take.sort(byDue).map((i) => i.action.id), held };
}
