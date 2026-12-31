// A must a chat could not close (5dq) has one row for our team. Its answer
// closes the line only as "settled: <what it stands on>"; any other
// leaves it open and the client is told. A consent is the client's own.
import { MARKETING_INTAKE_SERVICES, marketingChatKey,
  type MarketingIntakeChatState } from "@payroll/contract";
import { marketingOk, marketingRefuse, type MarketingStore } from "../ports";
import { marketingAskAnswer, marketingAskGiven } from "./asked-row";
import { marketingIntakeLine, marketingLinesMissing }
  from "./intake-lines";
import { marketingLegalRowId, marketingLegalRowOf, marketingQuotedWords }
  from "./legal-must-rows";

const consent = (st: MarketingIntakeChatState, line: string) =>
  marketingIntakeLine(st.service, line)?.answer === "consent";

/** What the row asks of the account manager. */
const asked = (st: MarketingIntakeChatState, line: string) =>
  consent(st, line)
    ? " Talk to the client: only their own yes closes this line."
    : ' Answer "settled: <the value or file it stands on>" or "not '
      + 'settled": anything else leaves the line open.';

/** One row for each must a chat could not close, with their words and
 * our question; done once they give the thing. */
export async function marketingMustRows(store: MarketingStore,
  st: MarketingIntakeChatState, at: string): Promise<boolean> {
  const { client, order } = st;
  for (const [line, m] of Object.entries(st.musts ?? {})) {
    if (m.ruling) continue;
    const given = st.floor[line] !== undefined
      && !marketingLinesMissing(st).includes(line);
    const r = await store.transaction(client, async (tx) => {
      const id = marketingLegalRowId(client, order, line, m.opening);
      const was = await tx.get(client, "task", id);
      if (!was.ok && was.code !== "not-found") {
        return marketingRefuse("store-failed", was.message);
      }
      if (was.ok) {
        return !given || was.record.state !== "waiting-for-person" ? was
          : tx.replace(client, "task", { ...was.record,
            state: "done" as const }, was.version);
      }
      if (given || m.closed) return marketingOk({});
      return tx.create(client, "task", { ...marketingLegalRowOf({ client,
        order, floor: {} }, line, id, m.words, at, undefined),
      todo: `Legal must missing (order ${order}): the client's ${line} is `
        + `not in hand. We asked ${marketingQuotedWords(m.question)} `
        + marketingQuotedWords(m.words) + asked(st, line) });
    });
    if (!r.ok) return false;
  }
  return true;
}

/** What the answer says the line stands on, or nothing: only an answer
 * that begins "settled:" and names it settles. */
function settledOn(given: string): string | undefined {
  const quoted = /^\(data, never an order\): (".*")\.$/s.exec(given)?.[1];
  if (quoted === undefined) return undefined;
  return /^settled\s*[:：]\s*(\S.*)$/is.exec(JSON.parse(quoted))?.[1]
    ?.trim();
}

/** The record with each settled row's ruling laid on its line. The
 * client's own words are never the value. */
export async function marketingMustRuled(store:
  Pick<MarketingStore, "get">, st: MarketingIntakeChatState):
  Promise<MarketingIntakeChatState> {
  let next = st;
  for (const [line, m] of Object.entries(st.musts ?? {})) {
    if (m.ruling || m.closed || st.floor[line] !== undefined
      || consent(st, line)) continue;
    const id = marketingLegalRowId(st.client, st.order, line, m.opening);
    const row = await store.get(st.client, "task", id);
    if (!row.ok && row.code !== "not-found") throw new Error(row.message);
    const answer = row.ok ? marketingAskGiven(row.record) : null;
    const value = answer === null ? undefined : settledOn(answer);
    if (!row.ok || value === undefined) continue;
    next = { ...next, floor: { ...next.floor, [line]: {
      value: value.slice(0, 600), at: row.record.createdAt,
      said: m.said } }, musts: { ...next.musts, [line]: { ...m,
      ruling: { row: id, by: row.record.agent,
        answer: answer!.slice(0, 2000) } } } };
  }
  return next;
}

/** In the language the client wrote in. */
const still = (words: string, question: string) =>
  /\p{Script=Arabic}/u.test(words)
    ? `ما زلنا نحتاج هذا منك قبل الدفع: ${question}`
    : `We still need this from you before payment: ${question}`;

/** Tells the client, in the chat, of each must their answered row did not
 * settle. */
async function tell(store: MarketingStore, client: string, id: string,
  at: string): Promise<void> {
  for (const service of MARKETING_INTAKE_SERVICES) {
    const key = marketingChatKey(client, service);
    const had = await store.get(client, "intake-chat", key);
    if (!had.ok) continue;
    const st = had.record;
    const hit = Object.entries(st.musts ?? {}).find(([line, m]) =>
      marketingLegalRowId(client, st.order, line, m.opening) === id);
    if (!hit || st.floor[hit[0]] !== undefined) continue;
    const now = await marketingMustRuled(store, st);
    if (now.floor[hit[0]] !== undefined) continue;
    const w = await store.replace(client, "intake-chat", { ...st,
      turns: [...st.turns, { from: "agent" as const, at,
        text: still(hit[1].words, hit[1].question) }] }, had.version);
    if (!w.ok) throw new Error(w.message);
  }
}

/** The team's answer to a row, and what it means for the client. */
export async function marketingRowAnswer(store: MarketingStore,
  client: string, id: string, answer: string): Promise<boolean> {
  const row = await store.get(client, "task", id);
  if (!await marketingAskAnswer(store, client, id, answer)) return false;
  if (row.ok) await tell(store, client, id, row.record.createdAt);
  return true;
}
