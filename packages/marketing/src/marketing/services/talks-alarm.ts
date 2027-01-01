// A late or wrong figure sent up to the operations manager as a talk
// (the one rule, engine talks.ts). The account manager opened it, with
// the alarm's own figures; the operations manager answers in its own
// words through `alarm_answer`; only the account manager ends it. It
// holds the order its subject belongs to (every delivery where it names
// none) until the account manager confirms. One about figures already read
// (talk-figures.ts) holds only their delivery: no post, ad or making. Our
// own housekeeping (a stale price list) holds nothing.
import {
  marketingAlarmKey, type MarketingAlarm, type MarketingPost,
} from "@payroll/contract";
import {
  marketingTalkAnswer, marketingTalkOpen, type MarketingTalk,
} from "@payroll/engine/marketing";
import {
  marketingOk, marketingRefuse, type MarketingStore,
} from "../ports";
import { marketingKeyedId } from "./common";
import { marketingAlarmTalkId, marketingFigureAlarm } from "./talk-figures";
import { marketingTalkFollow } from "./talks";

export { marketingAlarmTalkId };

type Tx = Parameters<typeof marketingTalkFollow>[0];

/** The job the chosen posts belong to, read from the documents each was
 * built from; none where those name no job, or more than one. */
export async function marketingPostsJob(store: MarketingStore,
  client: string, mine: (p: MarketingPost) => boolean):
  Promise<string | undefined> {
  const posts = await store.list(client, "post", mine);
  if (!posts.ok) return undefined;
  const refs = new Set(posts.records.flatMap((p) => p.record.builtFrom
    .map((r) => `${r.artifact}@${r.version}`)));
  const docs = await store.list(client, "document", (d) =>
    refs.has(`${d.envelope.artifact}@${d.envelope.version}`));
  if (!docs.ok) return undefined;
  const jobs = new Set(docs.records.flatMap((d) =>
    d.record.jobNumber ?? []));
  return jobs.size === 1 ? [...jobs][0] : undefined;
}

async function open(tx: Tx, a: MarketingAlarm, at: string) {
  const id = marketingAlarmTalkId(a.client, a);
  const had = await tx.get(a.client, "consult", id);
  if (had.ok) return null;
  const t = marketingTalkOpen({ id, client: a.client,
    channel: "escalation", opener: "account-manager",
    to: "operations-manager",
    question: `${marketingAlarmKey(a)}: ${a.figures} The client sees it `
      + `in these words: "${a.clientWords}"`,
    event: "answerer", jobNumber: a.jobNumber }, at);
  // an old price list is ours to read again, and no client's wait
  const w = await tx.create(a.client, "consult", { ...t,
    ...(a.piece ? { piece: a.piece } : {}),
    ...(a.kind === "price-stale" ? { housekeeping: true as const } : {}),
    ...(marketingFigureAlarm(a.kind)
      ? { aboutFigures: true as const } : {}) });
  return w.ok ? null : marketingRefuse("store-failed", w.message);
}

/** The talk of an alarm sent up, made once: a later pass makes the one
 * a crash lost. Says whether it stands. */
export async function marketingAlarmUp(store: MarketingStore,
  a: MarketingAlarm, at: string): Promise<boolean> {
  const r = await store.transaction(a.client, async (tx) =>
    await open(tx, a, at) ?? marketingOk({}));
  return r.ok;
}

/** The operations manager's words answer the talk, and the account
 * manager gets the task where it confirms or asks again. */
export async function marketingAlarmAnswered(tx: Tx, a: MarketingAlarm,
  words: string, at: { now: string; period: string }) {
  const lost = await open(tx, a, at.now);
  if (lost !== null) return lost;
  const got = await tx.get(a.client, "consult",
    marketingAlarmTalkId(a.client, a));
  if (!got.ok) return marketingRefuse("store-failed", got.message);
  const m = marketingTalkAnswer(got.record, "operations-manager", words,
    at.now);
  return m.ok ? marketingTalkFollow(tx, m.talk, got.version, at) : null;
}

/** The talk that tells of a talk stuck by damage. */
export const marketingTalkStuckId = (client: string, stuck: string) =>
  marketingKeyedId("talk", client, "stuck", stuck);

/** A talk that holds an order by damage goes up to the operations
 * manager on the same road, once, with its task. It holds the order of
 * the talk it tells of. */
export async function marketingTalkStuck(store: MarketingStore,
  client: string, stuck: string, says: string,
  at: { now: string; period: string | undefined;
    jobNumber?: string | undefined }): Promise<boolean> {
  const id = marketingTalkStuckId(client, stuck);
  const period = at.period;
  const r = await store.transaction(client, async (tx) => {
    if ((await tx.get(client, "consult", id)).ok) return marketingOk({});
    // no period, no task: left for the pass that has one
    if (period === undefined) return marketingOk({});
    const t = marketingTalkOpen({ id, client, channel: "escalation",
      opener: "account-manager", to: "operations-manager",
      question: says, jobNumber: at.jobNumber },
    at.now);
    const w = await tx.create(client, "consult", t);
    const got = await tx.get(client, "consult", id);
    if (!w.ok || !got.ok) {
      return marketingRefuse("store-failed", "not told");
    }
    return await marketingTalkFollow(tx as Tx, got.record, got.version,
      { now: at.now, period }) ?? marketingOk({});
  });
  return r.ok;
}
