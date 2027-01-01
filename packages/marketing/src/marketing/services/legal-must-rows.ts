// A must a chat could not close (5dq): one row for our team, before
// payment, with their words and our question. "We have none" to the
// licence, and a licence the reader finds unheld, go at once, and the
// client is told what is waited for.
import { marketingClientLine, marketingPeriodFrom, marketingPeriodKey,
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
  ...(job === undefined ? {} : { jobNumber: job }),
  agent: "account-manager", artifact: "escalation", step: "start",
  version: 1, key: marketingAskRowKey("legal", id), builtFrom: [],
  period: marketingPeriodKey(marketingPeriodFrom(at.slice(0, 10), 30)!),
  state: "waiting-for-person", createdAt: at, todo });

/** What a client who has no licence is told, once, in their language. */
/** The chat with the client told of each must that waits on our team
 * and was not yet said. The line goes before our own last message, so
 * that message's question stays last. */
export function marketingWaitTold(st: MarketingIntakeChatState):
  MarketingIntakeChatState {
  const due = Object.entries(st.musts ?? {})
    .filter(([, m]) => m.lack && !m.told && !m.closed);
  if (due.length === 0) return st;
  const at = st.turns.at(-1)?.at ?? new Date(0).toISOString();
  const lines = due.map(([, m]) => ({ from: "agent" as const, at,
    text: marketingClientLine("intake-musts.licence")[
      /\p{Script=Arabic}/u.test(m.words) ? "ar" : "en"] }));
  const cut = st.turns.at(-1)?.from === "agent"
    ? st.turns.length - 1 : st.turns.length;
  return { ...st, musts: { ...st.musts, ...Object.fromEntries(due
    .map(([line, m]) => [line, { ...m, told: true as const }])) },
  turns: [...st.turns.slice(0, cut), ...lines, ...st.turns.slice(cut)] };
}

/** Whether a line this reply asks is one our own text is about to say we
 * wait for: then ours alone is shown. */
export const marketingWaitSaid = (st: MarketingIntakeChatState,
  asking: readonly string[] | undefined) => (asking ?? []).some((line) => {
  const m = st.musts?.[line];
  return !!m?.lack && !m.told && !m.closed;
});

export const marketingMustConsent = (st: MarketingIntakeChatState,
  line: string) =>
  marketingIntakeLine(st.service, line)?.answer === "consent";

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
  return marketingVerdictStands(st) && (line !== "permits" || number);
};

const permitRowId = (client: string, order: string) =>
  marketingKeyedId("legal-lack", client, order, "permits", "none");

/** The permit question is put only where the sector may need one, so an
 * answer that closes it without a permit number goes to our team at once
 * to say whether one is needed (4gk). Nothing waits on the row. */
async function permitRow(store: MarketingStore,
  st: MarketingIntakeChatState, at: string): Promise<boolean> {
  const { client, order } = st;
  const held = st.floor["permits"];
  if (held?.said === undefined || held.toRead || /\p{Nd}/u.test(held.value)
    || marketingLinesMissing(st).includes("permits")) return true;
  const words = held.said.split(",")
    .map((n) => st.turns[Number(n)]?.text ?? "").join("\n").trim();
  const r = await store.transaction(client, async (tx) => {
    const id = permitRowId(client, order);
    const was = await tx.get(client, "task", id);
    if (was.ok) return was;
    if (was.code !== "not-found") {
      return marketingRefuse("store-failed", was.message);
    }
    const jobs = await tx.list(client, "job", (j) => j.order === order);
    if (!jobs.ok) return marketingRefuse("store-failed", jobs.message);
    const row = marketingMustRow(client, id, at,
      `Permit question (order ${order}): the client's answer has no `
      + `permit number. Their words: ${quoted(words || held.value)} Check `
      + "whether this order's subject needs one. Nothing waits on this "
      + "row.", jobs.records[0]?.record.number);
    return tx.create(client, "task", row);
  });
  return r.ok;
}

/** Once the licence or permit is in hand, the rows that asked for it by
 * client alone, and the permit question, are done. */
async function givenRows(store: MarketingStore,
  st: MarketingIntakeChatState): Promise<boolean> {
  const { client, order } = st;
  const ids = ["licence", "permits"].filter((line) => given(st, line))
    .flatMap((line) => [marketingKeyedId("legal-lack", client, line),
      ...(line === "permits" ? [permitRowId(client, order)] : [])]);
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
