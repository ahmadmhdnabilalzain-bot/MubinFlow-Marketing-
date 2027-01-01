// The same service bought again while a person has the chat. Until the
// person has answered, the hand-over stays: the new order and the
// client's words are kept on it and the person's row says so. Once
// answered, the chat is open for the new order and holds those words.
import type { MarketingIntakeChatState } from "@payroll/contract";
import { marketingOk, marketingRefuse, type MarketingStore } from "../ports";
import { marketingUnconfirmed } from "./intake-chat-yes";
import { marketingChatRowName } from "./intake-chat-watch";
import { HELD_TO } from "../../../../../tools/lib/held-to.mjs";
import { marketingHeldAlarm } from "./talks-held";
import { marketingShown } from "./standing-row";

type State = MarketingIntakeChatState;
type Turns = State["turns"];

export const marketingRoadNote = (st: State) => st.safeRoad?.again
  ? `; a new order came: ${st.safeRoad.again.order}` : "";

/** The chat off the safe road, for `order`: its own yes, and the words
 * kept while it waited. */
export function marketingRoadLeft(st: State, order: string,
  at: string): State {
  const { safeRoad, ...rest } = marketingUnconfirmed(st);
  return { ...rest, order, earlier: [...st.earlier ?? [], st.order],
    turns: [...st.turns, { from: "client", at, event: true,
    text: "[the client ordered this service again]" },
  ...safeRoad?.again?.words ?? []] };
}

/** Keeps a new order, and any words, on a hand-over still waiting. */
export async function marketingRoadWaits(store: MarketingStore,
  save: (next: State, base: State) => Promise<
    { ok: true } | { ok: false; code: string; message: string }>,
  st: State, order: string, at: string, words: Turns) {
  const road = st.safeRoad!;
  const next: State = { ...st, safeRoad: { ...road, again: { order,
    at: road.again?.order === order ? road.again.at : at,
    words: [...road.again?.words ?? [], ...words] } } };
  const name = marketingChatRowName(st);
  const said = next.safeRoad!.again!.words.at(-1)?.text;
  const told = await marketingHeldAlarm(store, st.client, name,
    "your chat with us", marketingShown(`${name}: a person has this `
      + `chat${marketingRoadNote(next)}.`
      + (said ? ` The client wrote: ${said}` : ""), 400),
    at, "chat", HELD_TO, undefined, undefined, undefined, st.order);
  if (!told) return marketingRefuse("store-failed", "try once more");
  const w = await save(next, st);
  if (!w.ok) return marketingRefuse("store-failed", "try once more");
  // the line the client was shown at the hand-over
  return marketingOk({ state: next, say: st.turns[road.turn]!.text });
}

/** Every hand-over a person has answered that a new order waits on. */
export async function marketingRoadAgain(
  env: { store: MarketingStore; now: () => string }, client: string,
  out: { failed: number }) {
  const l = await env.store.list(client, "intake-chat",
    (c) => !!c.safeRoad?.passed && !!c.safeRoad.again);
  if (!l.ok) throw new Error(l.message);
  for (const { record: st, version } of l.records) {
    const { order, at } = st.safeRoad!.again!;
    const w = await env.store.replace(client, "intake-chat",
      marketingRoadLeft(st, order, at), version);
    if (!w.ok) {
      out.failed += 1;
      continue;
    }
    // the matter the old order's rows name is over
    const name = marketingChatRowName(st);
    const rows = await env.store.list(client, "alarm", (a) =>
      a.kind === "talk-held" && a.closedAt === undefined
      && (a.subject === name || a.subject.startsWith(`${name} `)));
    if (!rows.ok) throw new Error(rows.message);
    for (const row of rows.records) {
      const done = await env.store.replace(client, "alarm",
        { ...row.record, closedAt: env.now() }, row.version);
      if (!done.ok) throw new Error(done.message);
    }
  }
}
