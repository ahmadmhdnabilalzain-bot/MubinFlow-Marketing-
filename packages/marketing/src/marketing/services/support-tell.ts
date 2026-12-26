// The talk in which one seat reads and passes what another drafted for a
// client (LEDGER 4rm): the words wait until it is confirmed.
import type { MarketingSupportEntry } from "@payroll/contract";
import type { MarketingStore } from "../ports/store";
import { marketingKeyedId } from "./common";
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
  const r = await marketingTalkTell(env.store, {
    id: marketingKeyedId("talk-support", e.client, e.id), client: e.client,
    channel: "support", opener: reader, to: writer, answered,
    ...(job === undefined ? {} : { jobNumber: job }),
    // what happened, and nobody's speech
    event: "answerer",
    question: `The reply on the support matter "${e.matter}" (entry `
      + `${e.id}) waits for your pass. The client is sent both languages: `
      + "read both. An answer is the English words, then a new line "
      + "`Arabic:` and the Arabic." },
  { now, period: await marketingTalkPeriod(env.store, e.client, now) });
  return r.ok;
}
