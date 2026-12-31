// A legal must the client has none of (5dq): "we have none" closes the
// chat's line and is written on the brief, and our team gets one row.
// While that row waits, nothing is made but the brief.
import { marketingPeriodFrom, marketingPeriodKey, type MarketingTask,
  type MarketingIntakeChatState } from "@payroll/contract";
import { marketingOk, marketingRefuse, type MarketingStore,
  type MarketingStoreOps } from "../ports";
import { marketingAskGiven, marketingAskRowKey } from "./asked-row";
import { marketingKeyedId } from "./common";

const LINES = ["licence", "permits"] as const;
const NONE = [/^(no|none|nothing|nope|nil)\b/i,
  /^(we )?(have (none|no )|do not have|don'?t have|haven'?t (got )?)/i,
  /^(لا يوجد|لا توجد|ما عند|ليس لدي|لا نملك|ما في)/u];

/** Whether the answer says there is none: a number is never that. */
export const marketingSaysNoLegal = (value: string): boolean => {
  const v = value.normalize("NFC").trim();
  return !/\p{Nd}/u.test(v) && NONE.some((p) => p.test(v));
};

const idOf = (client: string, line: string) =>
  marketingKeyedId("legal-lack", client, line);

type Said = { client: string; order: string;
  floor: Record<string, { value: string } | undefined>;
  musts?: MarketingIntakeChatState["musts"] };

/** The team's rows for what this signed chat answered: one opened for a
 * must the client has none of, closed once they give it. False where
 * that could not be saved. */
export async function marketingLegalRows(store: MarketingStore,
  said: Said, at: string): Promise<boolean> {
  const { client } = said;
  const r = await store.transaction(client, async (tx) => {
    for (const line of LINES) {
      const value = said.floor[line]?.value;
      if (value === undefined || said.musts?.[line]?.ruling) continue;
      const id = idOf(client, line);
      const was = await tx.get(client, "task", id);
      if (!was.ok && was.code !== "not-found") {
        return marketingRefuse("store-failed", was.message);
      }
      const none = marketingSaysNoLegal(value);
      const waits = was.ok && was.record.state === "waiting-for-person";
      if (none ? waits : !waits) continue;
      const jobs = await tx.list(client, "job",
        (j) => j.order === said.order);
      if (!jobs.ok) return marketingRefuse("store-failed", jobs.message);
      const job = jobs.records[0]?.record.number;
      const row = none ? rowOf(said, line, id, value, at, job)
        : { ...(was as { record: MarketingTask }).record,
          state: "done" as const };
      const w = was.ok
        ? await tx.replace(client, "task", row, was.version)
        : await tx.create(client, "task", row);
      if (!w.ok) return marketingRefuse("store-failed", w.message);
    }
    return marketingOk({});
  });
  return r.ok;
}

const rowOf = (said: Said, line: string, id: string, value: string,
  at: string, job: string | undefined): MarketingTask => ({ id,
  client: said.client, ...(job === undefined ? {} : { jobNumber: job }),
  agent: "account-manager", artifact: "escalation", step: "start",
  version: 1, key: marketingAskRowKey("legal", id), builtFrom: [],
  period: marketingPeriodKey(marketingPeriodFrom(at.slice(0, 10), 30)!),
  state: "waiting-for-person", createdAt: at,
  todo: `Legal must missing (order ${said.order}): the client has no `
    + `${line}. Nothing but the brief is made until you answer this row. `
    + quoted(value) });

/** Their words, whole or not at all (4za): a long answer is read on the
 * signed brief. */
const quoted = (value: string) => value.length <= 600
  ? `Their words: ${JSON.stringify(value)}`
  : "Their words are on the signed brief.";

/** The musts whose row still waits for the team. */
export async function marketingLegalWaits(store:
  Pick<MarketingStoreOps, "list">, client: string): Promise<string[]> {
  const l = await store.list(client, "task",
    (t) => t.state === "waiting-for-person");
  if (!l.ok) throw new Error(l.message);
  const open = new Set(l.records.map((r) => r.record.id));
  return LINES.filter((line) => open.has(idOf(client, line)));
}

/** One row for each must a chat could not close (5dq), with their words
 * and our question; done once they give the thing. */
export async function marketingMustRows(store: MarketingStore,
  st: MarketingIntakeChatState, at: string): Promise<boolean> {
  const { client, order } = st;
  for (const [line, m] of Object.entries(st.musts ?? {})) {
    if (m.ruling) continue;
    const given = st.floor[line] !== undefined;
    const r = await store.transaction(client, async (tx) => {
      const id = idOf(client, line);
      const was = await tx.get(client, "task", id);
      if (!was.ok && was.code !== "not-found") {
        return marketingRefuse("store-failed", was.message);
      }
      if (was.ok) {
        return !given || was.record.state !== "waiting-for-person" ? was
          : tx.replace(client, "task", { ...was.record,
            state: "done" as const }, was.version);
      }
      if (given) return marketingOk({});
      return tx.create(client, "task", { ...rowOf({ client, order,
        floor: {} }, line, id, m.words, at, undefined),
      todo: `Legal must missing (order ${order}): the client's ${line} is `
        + `not in hand. We asked ${quoted(m.question)} ${quoted(m.words)}`
        + " It stays open until they give it or you answer this row." });
    });
    if (!r.ok) return false;
  }
  return true;
}

/** The record with each answered row's ruling laid on its line. */
export async function marketingMustRuled(store:
  Pick<MarketingStore, "get">, st: MarketingIntakeChatState):
  Promise<MarketingIntakeChatState> {
  let next = st;
  for (const [line, m] of Object.entries(st.musts ?? {})) {
    if (m.ruling || st.floor[line] !== undefined) continue;
    const id = idOf(st.client, line);
    const row = await store.get(st.client, "task", id);
    if (!row.ok && row.code !== "not-found") throw new Error(row.message);
    const answer = row.ok ? marketingAskGiven(row.record) : null;
    if (!row.ok || answer === null) continue;
    next = { ...next, floor: { ...next.floor, [line]: {
      value: m.words.slice(0, 600), at: row.record.createdAt,
      said: m.said } }, musts: { ...next.musts, [line]: { ...m,
      ruling: { row: id, by: row.record.agent,
        answer: answer.slice(0, 2000) } } } };
  }
  return next;
}
