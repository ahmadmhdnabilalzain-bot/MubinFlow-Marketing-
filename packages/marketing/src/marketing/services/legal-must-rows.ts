// A legal must the client has none of (5dq): "we have none" closes the
// chat's line and is written on the brief, and our team gets one row.
// While that row waits, nothing is made but the brief.
import { marketingPeriodFrom, marketingPeriodKey, type MarketingTask,
  type MarketingIntakeChatState } from "@payroll/contract";
import { marketingOk, marketingRefuse, type MarketingStore,
  type MarketingStoreOps } from "../ports";
import {
  marketingAskKind, marketingAskRowKey, marketingAskTask,
} from "./asked-row";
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

/** One row for each order, line and opening of the line. */
export const marketingLegalRowId = (client: string, order: string,
  line: string, opening = 0) =>
  marketingKeyedId("legal-lack", client, order, line, String(opening));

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
      const id = marketingLegalRowId(client, said.order, line,
        said.musts?.[line]?.opening);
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
      const row = none ? marketingLegalRowOf(said, line, id, value, at, job)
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

export const marketingLegalRowOf = (said: Said, line: string,
  id: string, value: string, at: string,
  job: string | undefined): MarketingTask => ({ id,
  client: said.client, ...(job === undefined ? {} : { jobNumber: job }),
  agent: "account-manager", artifact: "escalation", step: "start",
  version: 1, key: marketingAskRowKey("legal", id), builtFrom: [],
  period: marketingPeriodKey(marketingPeriodFrom(at.slice(0, 10), 30)!),
  state: "waiting-for-person", createdAt: at,
  todo: `Legal must missing (order ${said.order}): the client has no `
    + `${line}. Nothing but the brief is made until you answer this row. `
    + marketingQuotedWords(value) });

/** Their words, whole or not at all (4za): a long answer is read on the
 * signed brief. */
export const marketingQuotedWords = (value: string) => value.length <= 600
  ? `Their words: ${JSON.stringify(value)}`
  : "Their words are on the signed brief.";

/** The musts whose row still waits for the team. */
export async function marketingLegalWaits(store:
  Pick<MarketingStoreOps, "list">, client: string): Promise<string[]> {
  const l = await store.list(client, "task",
    (t) => t.state === "waiting-for-person"
      && marketingAskTask(t) && marketingAskKind(t) === "legal");
  if (!l.ok) throw new Error(l.message);
  const open = l.records.map((r) => r.record.todo);
  return LINES.filter((line) => open.some((todo) => todo.includes(
    `the client has no ${line}.`) || todo.includes(
    `the client's ${line} is `)));
}
