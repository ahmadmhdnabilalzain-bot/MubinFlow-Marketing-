// A matter gone up past a silent manager is told to the Operations
// Manager: a talk of its own, the whole matter in it, which that seat
// confirms in its own words. The words are kept on the one row. Silent,
// it is asked again by the clock, as in every talk, and files no row.
import {
  marketingTalkOpen, type MarketingTalk,
} from "@payroll/engine/marketing";
import type { MarketingStore, MarketingStoreOps } from "../ports/store";
import { marketingKeyedId } from "./common";
import { marketingGulfDay, marketingPeriodAt } from "./period-at";
import { marketingTalkFollow } from "./talks";

const OM = "operations-manager";

function matter(t: MarketingTalk, subject: string, handUp: number) {
  const turns = t.turns.map((x) => `${x.by} (${x.kind}): ${x.text}`);
  return `talk-held/${subject}: hand-up ${handUp} of a `
    + `${t.channel} talk past a silent manager. ${t.asker} asked ${t.to}: `
    + `${t.question} -- The talk so far: ${turns.join(" | ")} -- `
    + "Confirm that you have it, with what you now do.";
}

async function periodOf(store: MarketingStore, t: MarketingTalk,
  at: string) {
  for (const id of [t.askerTask, t.consultTask]) {
    const got = await store.get(t.client, "task", id);
    if (got.ok && got.record.period) return got.record.period;
  }
  return marketingPeriodAt(store, t.client, marketingGulfDay(at));
}

/** Opens the talk of every hand-up that has none yet: one a crash or a
 * missing period left is made by a later wake. */
export async function marketingTellHandUps(store: MarketingStore,
  client: string, t: MarketingTalk, subject: string,
  at: string): Promise<void> {
  const row = `talk-held/${subject}`;
  const had = await store.get(client, "alarm", row);
  if (!had.ok) throw new Error(had.message);
  for (const { handUp, talk } of had.record.toldUp ?? []) {
    if (talk !== undefined) continue;
    const period = await periodOf(store, t, at);
    if (!period) return;
    const id = marketingKeyedId("talk", client, "told", subject,
      String(handUp));
    const r = await store.transaction(client, async (tx) => {
      const now = await tx.get(client, "alarm", row);
      if (!now.ok) return now;
      // the manager's talk is of the same matter and order
      const w = await tx.create(client, "consult", { ...marketingTalkOpen({
        id, client, channel: "escalation", opener: OM,
        to: "account-manager", event: "opener",
        question: matter(t, subject, handUp),
        ...t.jobNumber ? { jobNumber: t.jobNumber } : {} }, at),
      ...t.order ? { order: t.order } : {},
      ...t.service ? { service: t.service } : {} });
      const got = await tx.get(client, "consult", id);
      if (!w.ok) return w;
      if (!got.ok) return got;
      const noted = await tx.replace(client, "alarm", { ...now.record,
        toldUp: now.record.toldUp!.map((x) => x.handUp === handUp
          ? { ...x, talk: id } : x) }, now.version);
      if (!noted.ok) return noted;
      return await marketingTalkFollow(tx as never, got.record,
        got.version, { now: at, period }) ?? { ok: true as const };
    });
    if (!r.ok) throw new Error(`talk ${t.id}: Operations was not told`);
  }
}

/** What Operations said of a matter told to it, kept on its row. */
export async function marketingKeepHave(tx: MarketingStoreOps,
  t: MarketingTalk): Promise<boolean> {
  const said = [...t.turns].reverse().find((x) => x.by === OM
    && (x.kind === "confirm" || x.kind === "again"));
  if (t.channel !== "escalation" || !said
    || !t.question.startsWith("talk-held/talk ")) return true;
  const l = await tx.list(t.client, "alarm",
    (a) => a.toldUp?.some((x) => x.talk === t.id) === true);
  if (!l.ok) return false;
  for (const { record, version } of l.records) {
    const w = await tx.replace(t.client, "alarm", { ...record,
      toldUp: record.toldUp!.map((x) => x.talk === t.id ? { ...x, have: {
        confirmed: said.kind === "confirm",
        words: said.text, at: said.at } } : x) },
    version);
    if (!w.ok) return false;
  }
  return true;
}
