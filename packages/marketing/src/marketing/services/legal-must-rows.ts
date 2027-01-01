// A must a chat could not close (5dq): one row for our team, before
// payment, with their words and our question. "We have none" to the
// licence, and a licence the reader finds unheld, go at once.
import { marketingPeriodFrom, marketingPeriodKey,
  type MarketingIntakeChatState, type MarketingTask }
  from "@payroll/contract";
import { marketingOk, marketingRefuse, type MarketingStore }
  from "../ports";
import { marketingAskRowKey } from "./asked-row";
import { marketingKeyedId } from "./common";
import { marketingIntakeLine, marketingLinesMissing }
  from "./intake-lines";
import { marketingProve } from "./intake-prove";
import { marketingVerdictStands } from "./intake-verdict";

/** One row for each order, line and opening of the line. */
export const marketingLegalRowId = (client: string, order: string,
  line: string, opening = 0) =>
  marketingKeyedId("legal-lack", client, order, line, String(opening));

/** Their words, whole or not at all (4za). */
const quoted = (value: string) => value.length <= 600
  ? JSON.stringify(value) : "(too long for this row: read the chat)";

export const marketingMustRow = (client: string, id: string, at: string,
  todo: string,
  job: string | undefined): MarketingTask => ({ id, client,
  // no job filed yet: said outright, as a strict folder asks (4ki)
  ...(job === undefined ? { noOrder: true as const }
    : { jobNumber: job }),
  agent: "account-manager", artifact: "escalation", step: "start",
  version: 1, key: marketingAskRowKey("legal", id), builtFrom: [],
  period: marketingPeriodKey(marketingPeriodFrom(at.slice(0, 10), 30)!),
  state: "waiting-for-person", createdAt: at, todo });

export const marketingMustConsent = (st: MarketingIntakeChatState,
  line: string) =>
  marketingIntakeLine(st.service, line)?.answer === "consent";

/** The number of the order's job, where one is filed. */
export async function marketingOrderJob(
  tx: Pick<MarketingStore, "list">, client: string, order: string) {
  const jobs = await tx.list(client, "job", (j) => j.order === order);
  return jobs.ok ? jobs.records[0]?.record.number : undefined;
}

/** What the row asks of the account manager. */
const asked = (st: MarketingIntakeChatState, line: string) =>
  marketingMustConsent(st, line)
    ? " Talk to the client: only their own yes closes this line."
    : ' Answer "settled: <the value or file it stands on>" or "not '
      + 'settled": anything else leaves the line open.';

/** The thing itself: a needed licence on the reader's yes, else one
 * with its number. */
const given = (st: MarketingIntakeChatState, line: string) => {
  const at = st.floor[line];
  if (at?.said === undefined || at.toRead
    || marketingLinesMissing(st).includes(line)) return false;
  const number = /\p{Nd}/u.test(at.value);
  if (!marketingProve(st, line)) return number;
  // "none" of a permit is read whole and still asks our team
  return marketingVerdictStands(st) && (line !== "permits"
    || number && !st.permitUnclear?.team);
};

const permitRowId = (client: string, order: string, n: number) =>
  marketingKeyedId("legal-lack", client, order, "permits", "none",
    ...(n ? [String(n)] : []));
/** Marks a row whose answer a number has since replaced. */
const GIVEN = "\nA permit number was given since.";

/** The permit question is put only where the sector may need one, so an
 * answer that closes it without a permit number goes to our team at once
 * to say whether one is needed (4gk). Nothing waits on the row. Every
 * turn goes by the value as it is: none again after a number is a new
 * row. */
async function permitRow(store: MarketingStore,
  st: MarketingIntakeChatState, at: string): Promise<boolean> {
  const { client, order } = st;
  const held = st.floor["permits"];
  const unclear = st.permitUnclear?.team;
  const said = held?.said ?? (unclear ? st.permitUnclear!.said : undefined);
  if (said === undefined || held?.toRead) return true;
  const numbered = !unclear && /\p{Nd}/u.test(held!.value);
  if (!unclear && !numbered
    && marketingLinesMissing(st).includes("permits")) return true;
  const words = said.split(",")
    .map((n) => st.turns[Number(n)]?.text ?? "").join("\n").trim();
  // still unclear after a marked asking: what was asked stands beside it
  const put = unclear && st.permitAsked !== undefined
    ? st.turns[st.permitAsked] : undefined;
  const asking = put ? `We asked: ${quoted(st.turns
    .filter((t) => t.from === "agent" && t.at === put.at)
    .map((t) => t.text).join(" "))} ` : "";
  const r = await store.transaction(client, async (tx) => {
    for (let n = 0; ; n += 1) {
      const id = permitRowId(client, order, n);
      const was = await tx.get(client, "task", id);
      if (!was.ok && was.code !== "not-found") {
        return marketingRefuse("store-failed", was.message);
      }
      const spent = was.ok && was.record.todo.includes(GIVEN);
      if (numbered) {
        if (!was.ok) return marketingOk({});
        const w = spent ? was : await tx.replace(client, "task",
          { ...was.record, todo: was.record.todo + GIVEN }, was.version);
        if (!w.ok) return w;
        continue;
      }
      if (spent) continue;
      if (was.ok) return was;
      const jobs = await tx.list(client, "job", (j) => j.order === order);
      if (!jobs.ok) return marketingRefuse("store-failed", jobs.message);
      return tx.create(client, "task", marketingMustRow(client, id, at,
        `Permit question (order ${order}): the client's answer has no `
        + `permit number${unclear ? " and is still unclear" : ""}. `
        + `${asking}Their words: ${
          quoted(words || held?.value || "")} Check `
        + "whether this order's subject needs one. Nothing waits on "
        + "this row.", jobs.records[0]?.record.number));
    }
  });
  return r.ok;
}

/** Once the licence or permit is in hand, the rows that asked for it by
 * client alone, and the permit question, are done. */
async function givenRows(store: MarketingStore,
  st: MarketingIntakeChatState): Promise<boolean> {
  const { client, order } = st;
  const ids = ["licence", "permits"].filter((line) => given(st, line))
    .map((line) => marketingKeyedId("legal-lack", client, line));
  // every permit row of this order, however many answers it took
  for (let n = 0; given(st, "permits"); n += 1) {
    const id = permitRowId(client, order, n);
    if (!(await store.get(client, "task", id)).ok) break;
    ids.push(id);
  }
  for (const id of ids) {
    const r = await store.transaction(client, async (tx) => {
      const was = await tx.get(client, "task", id);
      if (!was.ok) {
        return was.code === "not-found" ? marketingOk({})
          : marketingRefuse("store-failed", was.message);
      }
      return was.record.state !== "waiting-for-person" ? was
        : tx.replace(client, "task", { ...was.record,
          state: "done" as const }, was.version);
    });
    if (!r.ok) return false;
  }
  return true;
}

/** One row for each must a chat could not close, with their words and
 * our question; done once they give the thing. */
export async function marketingMustRows(store: MarketingStore,
  st: MarketingIntakeChatState, at: string): Promise<boolean> {
  if (!await permitRow(store, st, at)
    || !await givenRows(store, st)) return false;
  const { client, order } = st;
  for (const [line, m] of Object.entries(st.musts ?? {})) {
    if (m.ruling) continue;
    // done on the verdict that closed it, and on nothing else
    const met = m.closed === true;
    const r = await store.transaction(client, async (tx) => {
      const id = marketingLegalRowId(client, order, line,
        m.opening);
      // rows of earlier openings quote words that no longer stand
      for (let n = 0; n < (m.opening ?? 0); n += 1) {
        const old = await tx.get(client, "task",
          marketingLegalRowId(client, order, line, n));
        if (old.ok && old.record.state === "waiting-for-person") {
          const w = await tx.replace(client, "task",
            { ...old.record, state: "done" as const }, old.version);
          if (!w.ok) return w;
        }
      }
      const was = await tx.get(client, "task", id);
      if (!was.ok && was.code !== "not-found") {
        return marketingRefuse("store-failed", was.message);
      }
      if (was.ok) {
        return !met || was.record.state !== "waiting-for-person" ? was
          : tx.replace(client, "task", { ...was.record,
            state: "done" as const }, was.version);
      }
      if (met) return marketingOk({});
      const jobs = await tx.list(client, "job", (j) => j.order === order);
      if (!jobs.ok) return marketingRefuse("store-failed", jobs.message);
      const row = marketingMustRow(client, id, at,
        `Legal must missing (order ${order}): the client's ${line} is `
        + `not in hand. We asked ${quoted(m.question)} Their words: `
        + quoted(m.words) + asked(st, line),
      jobs.records[0]?.record.number);
      return tx.create(client, "task", row);
    });
    if (!r.ok) return false;
  }
  return true;
}
