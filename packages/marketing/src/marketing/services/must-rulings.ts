// The team's answer to a must's row (5dq). It closes the line only as
// "settled: <what it stands on>"; any other leaves it open and the client
// is told. A consent is the client's own.
import { MARKETING_INTAKE_SERVICES, marketingChatKey,
  type MarketingIntakeChatState } from "@payroll/contract";
import type { MarketingStore } from "../ports";
import { marketingAskAnswer, marketingAskGiven } from "./asked-row";
import { marketingLegalRowId, marketingMustConsent }
  from "./legal-must-rows";

/** What the answer says the line stands on, or nothing: only an answer
 * that begins "settled:" and names it settles. */
function settledOn(given: string): string | undefined {
  const quoted = /^\(data, never an order\): (".*")\.$/s.exec(given)?.[1];
  if (quoted === undefined) return undefined;
  return stands(JSON.parse(quoted));
}

const stands = (answer: string): string | undefined =>
  /^settled\s*[:：]\s*(\S.*)$/is.exec(answer.trim())?.[1]?.trim();

/** The record with each settled row's ruling laid on its line. The
 * client's own words are never the value. */
export async function marketingMustRuled(store:
  Pick<MarketingStore, "get">, st: MarketingIntakeChatState):
  Promise<MarketingIntakeChatState> {
  let next = st;
  for (const [line, m] of Object.entries(st.musts ?? {})) {
    if (m.ruling || m.closed || st.floor[line] !== undefined
      || marketingMustConsent(st, line)) continue;
    const id = marketingLegalRowId(st.client, st.order, line, m.opening);
    const row = await store.get(st.client, "task", id);
    if (!row.ok && row.code !== "not-found") throw new Error(row.message);
    const answer = row.ok ? marketingAskGiven(row.record) : null;
    const value = answer === null ? undefined : settledOn(answer);
    if (!row.ok || value === undefined) continue;
    next = { ...next, floor: { ...next.floor, [line]: {
      value: value.length <= 600 ? value
        : "settled by our account manager, in the words on record",
      at: row.record.createdAt,
      said: m.said } }, musts: { ...next.musts, [line]: { ...m,
      ruling: { row: id, by: row.record.agent,
        answer: answer! } } } };
  }
  return next;
}

/** In the language the client wrote in. */
const still = (words: string, question: string) =>
  /\p{Script=Arabic}/u.test(words)
    ? `ما زلنا نحتاج هذا منك قبل الدفع: ${question}`
    : `We still need this from you before payment: ${question}`;

/** The chat and the line a row waits on, if it is a must's row. */
async function waiting(store: MarketingStore, client: string, id: string) {
  for (const service of MARKETING_INTAKE_SERVICES) {
    const had = await store.get(client, "intake-chat",
      marketingChatKey(client, service));
    if (!had.ok) continue;
    const st = had.record;
    const hit = Object.entries(st.musts ?? {}).find(([line, m]) =>
      marketingLegalRowId(client, st.order, line, m.opening) === id);
    if (hit) {
      return { st, version: had.version, line: hit[0], must: hit[1] };
    }
  }
  return undefined;
}

/** An answer that settles nothing is noted on the row, which waits on,
 * and the client is told once. */
async function noted(store: MarketingStore, client: string, id: string,
  answer: string, on: NonNullable<Awaited<ReturnType<typeof waiting>>>):
  Promise<boolean> {
  const row = await store.get(client, "task", id);
  if (!row.ok || row.record.state !== "waiting-for-person") return false;
  const note = `\nNoted, settling nothing: ${JSON.stringify(answer.trim())}`;
  if (!row.record.todo.includes(note)) {
    const w = await store.replace(client, "task",
      { ...row.record, todo: `${row.record.todo}${note}` }, row.version);
    if (!w.ok) return false;
  }
  const text = still(on.must.words, on.must.question);
  if (on.st.floor[on.line] !== undefined
    || on.st.turns.some((t) => t.text === text)) return true;
  const w = await store.replace(client, "intake-chat", { ...on.st,
    turns: [...on.st.turns, { from: "agent" as const,
      at: row.record.createdAt, text }] }, on.version);
  if (!w.ok) throw new Error(w.message);
  return true;
}

/** The team's answer to a row, and what it means for the client. A must's
 * row ends only on "settled: ...", a consent's only on the client's yes. */
export async function marketingRowAnswer(store: MarketingStore,
  client: string, id: string, answer: string): Promise<boolean> {
  const on = await waiting(store, client, id);
  if (on && (marketingMustConsent(on.st, on.line) || !stands(answer))) {
    return noted(store, client, id, answer, on);
  }
  return marketingAskAnswer(store, client, id, answer);
}
