// The talk in which one seat reads and passes what another drafted for a
// client (LEDGER 4rm): the words wait until it is confirmed.
import type { MarketingSupportEntry } from "@payroll/contract";
import {
  marketingSaid, marketingTalkOpen,
} from "@payroll/engine/marketing";
import type { MarketingStore } from "../ports/store";
import { marketingKeyedId } from "./common";
import { marketingTalkHeldAlarm } from "./talks-held";
import { marketingTalkPeriod, marketingTalkTell } from "./talks-s";

/** The job the talk's tasks are filed under: the order the entry names,
 * else the client's latest. A strict folder takes no task without one. */
async function jobOf(store: MarketingStore, e: MarketingSupportEntry) {
  const l = await store.list(e.client, "job");
  if (!l.ok) return undefined;
  const jobs = l.records.map((x) => x.record).sort((a, b) => b.n - a.n);
  return (jobs.find((j) => j.number === e.order) ?? jobs[0])?.number;
}

/** Tells `reader` what `writer` drafted. Where it drafted nothing, no
 * answer is filed and the question stays open. Written before the last
 * reply record, so a failed pass tells it. */
export async function marketingSupportTell(env: { store: MarketingStore;
  now: () => string }, e: MarketingSupportEntry, reader: string,
writer: string, answered: string | undefined): Promise<boolean> {
  const now = env.now();
  const job = await jobOf(env.store, e);
  const start = {
    id: marketingKeyedId("talk-support", e.client, e.id), client: e.client,
    channel: "support" as const, opener: reader as never,
    to: writer as never,
    ...(job === undefined ? {} : { jobNumber: job }),
    // what happened, and nobody's speech
    event: "answerer" as const,
    question: `The reply on the support matter "${e.matter}" (entry `
      + `${e.id}) waits for your pass. The client is sent both languages: `
      + "read both. An answer is the English words, then a new line "
      + "`Arabic:` and the Arabic." };
  const r = await marketingTalkTell(env.store, { ...start, answered },
    { now, period: await marketingTalkPeriod(env.store, e.client, now) });
  if (r.ok || job !== undefined) return r.ok;
  // no job yet to file a seat's task under: the talk lies on the client's
  // own record, a person is told, and nothing is lost or drafted again
  const talk = marketingTalkOpen({ ...start,
    // the account manager passes it, unless the words are their own
    ...(writer === "account-manager" ? {}
      : { opener: "account-manager" as never }),
    question: marketingSaid(start.question),
    ...(answered === undefined ? {}
      : { answered: marketingSaid(answered) }) }, now);
  const made = await env.store.create(e.client, "consult", talk);
  return (made.ok || made.code === "exists")
    && marketingTalkHeldAlarm(env.store, e.client, talk,
      "no job yet to file the pass under; a person reads the reply", now);
}
