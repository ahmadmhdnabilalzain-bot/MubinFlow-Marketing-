// The team's answer to a must's row (5dq). It closes the line only as
// "settled: <what it stands on>"; any other leaves it open and the client
// is told. A consent is the client's own.
import { MARKETING_INTAKE_SERVICES, marketingChatKey,
  type MarketingIntakeChatState }
  from "@payroll/contract";
import type { MarketingStore } from "../ports";
import { marketingAskAnswer, marketingAskGiven } from "./asked-row";
import { marketingKeyedId } from "./common";
import { marketingIntakeLine } from "./intake-lines";
import { marketingColourRowId, marketingColoursIn,
  marketingColoursRuled } from "./intake-logo-colours";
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

/** The lines an earlier road filed a row for, by client and line. */
const EARLIER = ["licence", "permits"];
const earlierId = (client: string, line: string) =>
  marketingKeyedId("legal-lack", client, line);

/** That road's row for this chat's line, where it names its order. */
async function earlierRow(store: Pick<MarketingStore, "get">,
  st: MarketingIntakeChatState, line: string) {
  const row = await store.get(st.client, "task", earlierId(st.client, line));
  if (!row.ok && row.code !== "not-found") throw new Error(row.message);
  return row.ok && row.record.todo.includes(`(order ${st.order}):`)
    ? row.record : undefined;
}

/** What the line was asked and answered, as a must holds it. */
function earlierMust(st: MarketingIntakeChatState, line: string) {
  const at = st.floor[line];
  if (at?.said === undefined) return undefined;
  const what = marketingIntakeLine(st.service, line)?.what ?? line;
  return { words: at.value, question: [what].flat().join(" "),
    said: at.said };
}

/** An earlier road's settled row, kept as a ruling on its order's line. */
async function earlierRuled(store: Pick<MarketingStore, "get">,
  st: MarketingIntakeChatState): Promise<MarketingIntakeChatState> {
  let next = st;
  for (const line of EARLIER) {
    const must = earlierMust(st, line);
    // a must of this road, open or over, speaks for the line
    if (!must || st.musts?.[line]) continue;
    const row = await earlierRow(store, st, line);
    const answer = row ? marketingAskGiven(row) : null;
    if (!row || answer === null || settledOn(answer) === undefined) continue;
    const { value, said } = st.floor[line]!;
    next = { ...next, musts: { ...next.musts, [line]: { ...must,
      ruling: { row: row.id, by: row.agent, answer, value,
        said: said! } } } };
  }
  return next;
}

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
    const held = { value: value.length <= 600 ? value
      : "settled by our account manager, in the words on record",
    said: m.said };
    next = { ...next, floor: { ...next.floor,
      [line]: { ...held, at: row.record.createdAt } },
    musts: { ...next.musts, [line]: { ...m, ruling: { row: id,
      by: row.record.agent, answer: answer!, ...held } } } };
  }
  return marketingColoursRuled(store, await earlierRuled(store, next));
}

/** Whether the row waits on a logo's colours. */
async function coloursRow(store: Pick<MarketingStore, "get">,
  client: string, id: string): Promise<boolean> {
  for (const service of MARKETING_INTAKE_SERVICES) {
    const had = await store.get(client, "intake-chat",
      marketingChatKey(client, service));
    if (had.ok && had.record.logoColours?.team
      && marketingColourRowId(had.record) === id) return true;
  }
  return false;
}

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
    for (const line of EARLIER) {
      const must = id === earlierId(client, line)
        ? earlierMust(st, line) : undefined;
      if (must && await earlierRow(store, st, line)) {
        return { st, version: had.version, line, must };
      }
    }
  }
  return undefined;
}

/** An answer that settles nothing is noted on the row, which waits on.
 * The line stays open, and the seat is told it is still needed. */
async function noted(store: MarketingStore, client: string, id: string,
  answer: string): Promise<boolean> {
  const row = await store.get(client, "task", id);
  if (!row.ok || row.record.state !== "waiting-for-person") return false;
  const note = `\nNoted, settling nothing: ${JSON.stringify(answer.trim())}`;
  if (row.record.todo.includes(note)) return true;
  const w = await store.replace(client, "task",
    { ...row.record, todo: `${row.record.todo}${note}` }, row.version);
  return w.ok;
}

/** The team's answer to a row, and what it means for the client. A must's
 * row ends only on "settled: ...", a consent's only on the client's yes. */
export async function marketingRowAnswer(store: MarketingStore,
  client: string, id: string, answer: string): Promise<boolean> {
  if (await coloursRow(store, client, id)
    && marketingColoursIn(answer).length === 0) {
    return noted(store, client, id, answer);
  }
  const on = await waiting(store, client, id);
  // an earlier road's row may outlive its chat: it waits all the same
  const held = on !== undefined
    || EARLIER.some((line) => id === earlierId(client, line));
  if (held && (!stands(answer)
    || on !== undefined && marketingMustConsent(on.st, on.line))) {
    return noted(store, client, id, answer);
  }
  return marketingAskAnswer(store, client, id, answer);
}
