// A chat handed to a person and left past its time. The Account Manager's
// seat is woken to write one more message and the chat agent's seat passes
// it or not; only passed words are sent, once, and none where the client
// has written since. A silent seat is asked again on the common clock.
import {
  marketingChatKey, type MarketingIntakeChatState,
} from "@payroll/contract";
import {
  marketingAnswerBy, marketingTalkAgain, marketingTalkAnswer,
  marketingTalkConfirm, marketingTalkUnheard, marketingTalkWakeAt,
  type MarketingTalk, type MarketingTalkMove,
} from "@payroll/engine/marketing";
import { marketingOk, marketingRefuse, type MarketingStore } from "../ports";
import { marketingWordTurns } from "./chat-words";
import {
  MARKETING_HANDED_PASSER as PASSER, MARKETING_HANDED_WRITER as WRITER,
  marketingHandedOpened, marketingHandedTalkId,
} from "./intake-handed-talk";
import {
  marketingSupportPassedBy, marketingSupportRead, marketingSupportSay,
  type MarketingSupportWords,
} from "./support-words";
import { marketingHeldAlarm } from "./talks-held";
import { marketingTalkWoken } from "./talks-wake";

export type MarketingHandedAsk = { client: string; order: string;
  service: string; lang: "en" | "ar"; reason: string;
  turns: { from: string; text: string }[];
  /** Why the last words were not passed. */
  refused?: string };
export type MarketingHandedSeats = {
  /** The Account Manager's words; null where the seat said nothing. */
  write: (a: MarketingHandedAsk) => Promise<MarketingSupportWords | null>;
  /** The chat agent's reading of them; null where it said nothing. */
  pass: (a: MarketingHandedAsk & MarketingSupportWords) =>
    Promise<{ ok: boolean; words: string } | null> };

/** After words not passed, the writer is asked again no sooner. */
const AFTER_NO_MS = 360 * 60_000;

/** The hand-over that still waits: nothing sent, nothing from the client. */
function waiting(st: MarketingIntakeChatState) {
  const r = st.safeRoad;
  return r && !r.passed
    && !st.turns.slice(r.turn + 1).some((x) => x.from === "client")
    ? r : undefined;
}

function moved(m: MarketingTalkMove): MarketingTalk {
  if (!m.ok) throw new Error(`the handed chat's talk: ${m.why}`);
  return m.talk;
}

/** The talk on record, made on first use, and how to keep it. */
async function held(store: MarketingStore, t: MarketingTalk) {
  const made = await store.create(t.client, "consult", t);
  if (!made.ok && made.code !== "exists") throw new Error(made.message);
  const got = await store.get(t.client, "consult", t.id);
  if (!got.ok) throw new Error(got.message);
  let version = got.version;
  return { talk: got.record, keep: async (next: MarketingTalk) => {
    const w = await store.replace(t.client, "consult", next, version);
    if (!w.ok) throw new Error(`talk ${t.id}: ${w.message}`);
    version = w.version;
    return next;
  } };
}

/** One asking of each side the talk waits for; the passed words, or
 * nothing to send yet. */
async function asked(store: MarketingStore, seats: MarketingHandedSeats,
  ask: MarketingHandedAsk, open: MarketingTalk, at: string):
  Promise<{ words: MarketingSupportWords; talk: MarketingTalk } | null> {
  const h = await held(store, open);
  let t = h.talk;
  const last = t.turns.at(-1)!;
  if (t.state !== "confirmed") {
    if (last.kind === "again"
      && Date.parse(at) - Date.parse(last.at) < AFTER_NO_MS) return null;
    if (marketingTalkWakeAt(t)) {
      const woken = await marketingTalkWoken(store, ask.client, t, at);
      if (woken === t) return null;
      t = await h.keep(woken);
    }
  }
  if (t.state === "open") {
    const refused = t.turns.filter((x) => x.kind === "again").at(-1)?.text;
    const drafted = await seats.write({ ...ask,
      ...(refused ? { refused } : {}) });
    const reply = drafted
      && marketingSupportRead(marketingSupportSay(drafted));
    if (!reply) {
      await h.keep(marketingTalkUnheard(t, WRITER, at));
      return null;
    }
    t = await h.keep(moved(marketingTalkAnswer(t, WRITER,
      marketingSupportSay(reply), at)));
  }
  const words = marketingSupportRead(t.answer ?? "");
  if (!words) throw new Error(`talk ${t.id}: its answer is not whole`);
  if (t.state === "confirmed") return { words, talk: t };
  const v = await seats.pass({ ...ask, ...words });
  if (!v || !v.words.trim()) {
    await h.keep(marketingTalkUnheard(t, PASSER, at));
    return null;
  }
  t = await h.keep(moved((v.ok ? marketingTalkConfirm
    : marketingTalkAgain)(t, PASSER, v.words, at)));
  return v.ok ? { words, talk: t } : null;
}

/** Adds the one message, unless the chat has moved meanwhile. */
const send = (store: MarketingStore, client: string, key: string,
  words: MarketingSupportWords, lang: "en" | "ar", at: string) =>
  store.transaction(client, async (tx) => {
    const got = await tx.get(client, "intake-chat", key);
    if (!got.ok) return marketingRefuse("store-failed", got.message);
    const st = got.record, road = waiting(st);
    if (!road) return marketingOk({ sent: false });
    const passed = marketingSupportPassedBy(words, lang, PASSER);
    const w = await tx.replace(client, "intake-chat", { ...st,
      safeRoad: { ...road, passed }, turns: [...st.turns,
        ...marketingWordTurns("agent" as const, passed[lang], at)] },
    got.version);
    return w.ok ? marketingOk({ sent: true })
      : marketingRefuse("store-failed", w.message);
  });

async function one(store: MarketingStore, seats: MarketingHandedSeats,
  st: MarketingIntakeChatState, key: string, at: string): Promise<void> {
  const road = waiting(st);
  if (!road || at < marketingAnswerBy(road.at)) return;
  const { client, order } = st;
  const name = `chat ${marketingHandedTalkId(order, road.turn)}`;
  if (!await marketingHeldAlarm(store, client, name, name,
    "a chat handed to a person still waits", at)) {
    throw new Error(`no alarm could be raised on the chat of ${order}`);
  }
  const said = st.turns.filter((x) => x.from === "client").at(-1)?.text ?? "";
  const lang = /[\u0600-\u06FF]/.test(said) ? "ar" as const : "en" as const;
  const got = await asked(store, seats, { client, order, lang,
    service: st.service, reason: road.reason,
    turns: st.turns.map((x) => ({ from: x.from, text: x.text })) },
  marketingHandedOpened(client, order, road.turn, said || road.reason,
    at), at);
  if (!got) return;
  const w = await send(store, client, key, got.words, lang, at);
  if (!w.ok) throw new Error(w.message);
}

/** One pass over every client's handed-over chats. A chat that fails
 * never stops the others; the failures are thrown after. */
export async function marketingHandedChats(store: MarketingStore,
  at: string, seats: MarketingHandedSeats): Promise<void> {
  const all = await store.operatorViewClientIds();
  if (!all.ok) throw new Error(all.message);
  const failed: string[] = [];
  for (const client of all.clients) {
    const l = await store.list(client, "intake-chat", (c) => !!waiting(c));
    if (!l.ok) throw new Error(l.message);
    for (const { record } of l.records) {
      await one(store, seats, record,
        marketingChatKey(client, record.service), at)
        .catch((e) => failed.push(`${client}: ${String(e)}`));
    }
  }
  if (failed.length > 0) throw new Error(failed.join("; "));
}
