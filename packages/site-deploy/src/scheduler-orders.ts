// The due rules of an order that waits on the client (LEDGER 4rg, 4rm),
// run by the scheduler with the system as the actor:
//  1. one reminder every 24 hours while the client owes us something,
//     before and after payment, never more than one in 24 hours;
//  2. thirty days of silence after payment closes the order: a filed
//     close record, no refund, one closing note. Before payment silence
//     closes nothing;
//  3. seven days after the last of the two revision rounds with no
//     approval, one note asks what exactly the issue is, filed for the
//     client matter's senior seat. The delivery is never marked
//     accepted. A fact correction (4rl) is not a round, so it does not
//     move the seven days.
import {
  marketingCloseForSilence, marketingLogIn, marketingOk, marketingTalkHold,
  type MarketingJobEnv,
} from "@payroll/marketing/marketing";
import type { SchedulerRecords } from "./scheduler";
import { OWES_WORDS, NOTES } from "./scheduler-words";

const H = 3_600_000, DAY = 24 * H;
export const REMIND_EVERY_MS = DAY;
export const CLOSE_AFTER_MS = 30 * DAY;
export const ISSUE_AFTER_MS = 7 * DAY;
export const ROUNDS_INCLUDED = 2;
/** The senior seat that reads the client's reply: the seat of the
 * client-comms matter in org/approvals.json (LEDGER 4rd). */
export const SENIOR_SEAT = "account-manager";
const SYSTEM = { kind: "system", id: "scheduler" } as const;

/** What the rules need to know of one order, said by the host. */
export type OrderFacts = { order: string; job?: string; paid: boolean;
  /** The order waits on the client now. */
  waiting: boolean; owes?: { en: string; ar: string };
  /** When it began to wait, and the client's last act (ISO). */
  waitingSince: string; lastClientActionAt: string;
  /** The day the question was put, where the count starts later than it. */
  askedAt?: string;
  /** Reminded like any other, but never closed for silence: a paid order
   * whose other work runs, or one not yet told what is missing. */
  keepOpen?: boolean;
  approved: boolean; roundsUsed: number; lastRoundAt?: string };

export interface OrderWatch {
  facts(client: string): Promise<OrderFacts[]>;
  /** Stops the order's work after the close; optional. */
  close?(client: string, order: string, at: string): Promise<void>;
  /** The address of the support page, named in the note that asks
   * what the issue is (LEDGER 4rm); absent: no link is named. */
  supportLink?: string;
}

/** What the scheduler remembers of one order. */
export type OrderRuleState = { nudges: number; lastNudgeAt?: string;
  closedAt?: string; issueAskedAt?: string };

const COLLECTION = "order-rules";
const ms = (iso: string) => Date.parse(iso);

type Note = { en: string; ar: string };

/** Queues one note and files it on the job, once for its id. */
async function note(env: MarketingJobEnv, f: OrderFacts, client: string,
  id: string, reason: string, text: Note, what: string) {
  return env.store.transaction(client, async (tx) => {
    const made = await tx.create(client, "client-message", {
      id, client, ...(f.job ? { jobNumber: f.job } : {}),
      direction: "out", state: "queued", reason, text, at: env.now() });
    if (!made.ok) return made.code === "exists" ? marketingOk({})
      : made;
    if (!f.job) return marketingOk({});
    const ev = await marketingLogIn(tx, env.now, { client, job: f.job,
      by: SYSTEM, kind: "follow-up", ref: id, what });
    return ev.ok ? marketingOk({}) : ev;
  });
}

/** When the order's own service last reminded the client of it, or 0: one
 * wait has one reminder a day, whichever of the two went first. */
async function ownRemindedAt(records: SchedulerRecords, client: string,
  order: string) {
  type Own = { client: string; kind: string; key: string; at: string };
  const all = await records.list?.<Own>("client-message") ?? [];
  return Math.max(0, ...all.map((x) => x.value).filter((m) =>
    m.client === client && m.kind === "reminder"
    && m.key.split("/").includes(order)).map((m) => ms(m.at)));
}

async function remind(env: MarketingJobEnv, f: OrderFacts, client: string,
  s: OrderRuleState, at: string, own: number): Promise<OrderRuleState> {
  const from = Math.max(ms(f.waitingSince), own, s.lastNudgeAt
    ? ms(s.lastNudgeAt) : 0);
  if (!f.waiting || ms(at) - from < REMIND_EVERY_MS) return s;
  const n = s.nudges + 1;
  const r = await note(env, f, client, `${f.order}/nudge-${n}`,
    "client-reminder", NOTES.nudge(f.owes ?? OWES_WORDS),
    `Daily reminder ${n} queued: the order waits on the client`);
  return r.ok ? { ...s, nudges: n, lastNudgeAt: at } : s;
}

async function closeIfSilent(env: MarketingJobEnv, f: OrderFacts,
  client: string, s: OrderRuleState, at: string, w: OrderWatch,
  records: SchedulerRecords): Promise<OrderRuleState> {
  const since = Math.max(ms(f.waitingSince), ms(f.lastClientActionAt));
  if (f.keepOpen) return s;
  if (!f.paid || !f.waiting || ms(at) - since < CLOSE_AFTER_MS) return s;
  // no order is closed while a talk between agents is not confirmed
  if (await marketingTalkHold(env.store, client, f.job) !== null) return s;
  const r = await note(env, f, client, `${f.order}/closed`,
    "order-closed", NOTES.closed(f.owes ?? OWES_WORDS,
    f.askedAt ?? f.waitingSince),
    "Order closed: 30 days of silence "
    + "since the client was asked, no refund");
  if (!r.ok) return s;
  if (f.job && !await closeJob(env, client, f.job)) return s;
  await records.put("order-close", `${client}/${f.order}`, { client,
    order: f.order, at, by: SYSTEM, refund: false,
    reason: "30 days without the client since they were asked" });
  await w.close?.(client, f.order, at);
  return { ...s, closedAt: at };
}

/** Files the job's close as the system's; closed already is done. */
async function closeJob(env: MarketingJobEnv, client: string,
  job: string): Promise<boolean> {
  const r = await env.store.transaction(client, (tx) =>
    marketingCloseForSilence(tx, env.now, { client, job, by: SYSTEM }));
  return r.ok || r.code === "job-closed";
}

async function askIssue(env: MarketingJobEnv, f: OrderFacts,
  client: string, s: OrderRuleState, at: string,
  records: SchedulerRecords, link?: string): Promise<OrderRuleState> {
  if (s.issueAskedAt || f.approved || f.roundsUsed < ROUNDS_INCLUDED
    || !f.lastRoundAt || ms(at) - ms(f.lastRoundAt) < ISSUE_AFTER_MS) {
    return s;
  }
  const r = await note(env, f, client, `${f.order}/issue`, "ask-issue",
    NOTES.issue(link), "Seven days after the last round, no approval: the "
    + "client was asked what the issue is");
  if (!r.ok) return s;
  await records.put("senior-queue", `${client}/${f.order}/issue`,
    { client, order: f.order, seat: SENIOR_SEAT, kind: "issue-reply",
      status: "open", at, by: SYSTEM });
  return { ...s, issueAskedAt: at };
}

/** Runs the three rules for every order of a client; what it did. */
export async function runOrderRules(env: MarketingJobEnv, client: string,
  w: OrderWatch, records: SchedulerRecords) {
  const done: string[] = [];
  for (const f of await w.facts(client)) {
    const key = `${client}/${f.order}`, at = env.now();
    const was = await records.get<OrderRuleState>(COLLECTION, key)
      ?? { nudges: 0 };
    if (was.closedAt) continue;
    let s = await closeIfSilent(env, f, client, was, at, w, records);
    if (!s.closedAt) s = await remind(env, f, client, s, at,
      await ownRemindedAt(records, client, f.order));
    if (!s.closedAt) s = await askIssue(env, f, client, s, at, records,
      w.supportLink);
    if (JSON.stringify(s) !== JSON.stringify(was)) {
      await records.put(COLLECTION, key, s);
      done.push(`${f.order}: ${s.closedAt && !was.closedAt ? "closed"
        : s.issueAskedAt && !was.issueAskedAt ? "issue asked"
          : "reminded"}`);
    }
  }
  return done;
}
