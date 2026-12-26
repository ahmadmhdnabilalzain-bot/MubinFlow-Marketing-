// The watch's talk after a manager ruled against (LEDGER 4rm, 5ca), once
// a tick: what the client was really sent is read by the watcher with
// the ruling before it; where it does not pass, the account manager
// writes one more line in the client's language, sent only if the watch
// passes it and recorded on the safe road. Once per alarm, never after
// the client has written; then it waits.
import {
  MARKETING_TALK_ROUNDS, type MarketingIntakeChatState,
} from "@payroll/contract";
import {
  marketingMarkOf, marketingTalkDue, marketingTalkFile,
  marketingTalkRead, marketingTalkRetries, marketingTalkUnmet,
  type MarketingTalk,
} from "@payroll/engine/marketing";
import { marketingOk, marketingRefuse, type MarketingStore } from "../ports";
import { marketingWordTurns } from "./chat-words";
import {
  marketingWatchInput, type MarketingWatch, type MarketingWatchInput,
} from "./intake-chat-watch";
import {
  marketingSupportPassedBy, marketingSupportSay,
  type MarketingSupportWords,
} from "./support-words";
import { marketingTalkHeldAlarm, marketingTalkReleased } from "./talks-held";

export type MarketingWatchAfter = {
  watch: MarketingWatch["read"];
  /** The account manager's line in both languages; null where none. */
  write: (i: { input: MarketingWatchInput; ruled: string;
    lang: "en" | "ar"; refused: string[] }) =>
    Promise<MarketingSupportWords | null> };
type Env = { store: MarketingStore; now: () => string };
type Held = { talk: MarketingTalk; version: number };
const SENT = "reply: ";

/** Every ruled watch talk of every client, taken one step. */
export async function marketingWatchAfter(env: Env,
  ports: MarketingWatchAfter): Promise<{ acted: number; held: number }> {
  const out = { acted: 0, held: 0 };
  const all = await env.store.operatorViewClientIds();
  if (!all.ok) throw new Error(all.message);
  for (const client of all.clients) {
    const l = await env.store.list(client, "consult", (c) =>
      c.channel === "intake-watch" && marketingTalkDue(c));
    if (!l.ok) throw new Error(l.message);
    for (const r of l.records) {
      const got = await step(env, ports,
        { talk: r.record, version: r.version });
      if (got) out[got] += 1;
    }
  }
  return out;
}

const spent = (t: MarketingTalk) => marketingTalkUnmet(t)
  >= MARKETING_TALK_ROUNDS * (1 + marketingTalkRetries(t));

/** What the manager ruled, with the words given since. */
function ruledOf(t: MarketingTalk): string {
  const from = t.turns.map((x) => x.kind).lastIndexOf("ruling");
  return t.turns.slice(from).filter((x) => x.kind === "ruling"
    || (x.kind === "ask" && x.by !== t.to)).map((x) => x.text).join(" | ");
}

async function step(env: Env, ports: MarketingWatchAfter,
  was: Held): Promise<"acted" | "held" | null> {
  const t = await marketingTalkReleased(env.store, was.talk.client, was.talk);
  const chats = await env.store.list(t.client, "intake-chat",
    (c) => c.order === t.order);
  if (!chats.ok) throw new Error(chats.message);
  const found = chats.records[0];
  const hold = async (why: string) => {
    if (!await marketingTalkHeldAlarm(env.store, t.client, t,
      `${why}; the order is held`, env.now())) {
      throw new Error(`nobody was told of ${t.id}`);
    }
    return "held" as const;
  };
  if (!found) return hold("its chat is gone");
  const st = found.record, sent = st.turns.at(-1);
  if (spent(t)) return hold("no message that does what was ruled");
  const judged = new Set(t.turns.filter((x) => x.kind === "event"
    && x.text.includes(SENT)).map((x) => marketingMarkOf(
    x.text.slice(x.text.indexOf(SENT) + SENT.length))));
  const refused = t.turns.filter((x) => x.kind === "answer" && x.by === t.to)
    .map((x) => x.text);
  const old = new Set([...refused.map((x) => marketingMarkOf(x)), ...judged]);
  const ruled = ruledOf(t);
  const read = (reply: string) => {
    const before = { ...st, turns: st.turns.slice(0,
      reply === sent?.text ? -1 : undefined) };
    return { ...marketingWatchInput(before, reply, false), ruled };
  };
  const last = sent?.from === "agent" ? sent.text : "";
  if (last && !old.has(marketingMarkOf(last))) {
    return judge(env, ports, { talk: t, version: was.version }, read(last));
  }
  const since = st.safeRoad?.turn ?? st.turns.length - 1;
  if (st.turns.slice(since + 1).some((x) => x.from === "client")) {
    return hold("the client has written since; the chat agent answers");
  }
  const asked = st.turns.filter((x) => x.from === "client").at(-1);
  const lang = /[\u0600-\u06FF]/.test(asked?.text ?? "") ? "ar" : "en";
  const w = await ports.write({ input: read(""), ruled, lang, refused });
  const line = w?.[lang].trim() ?? "";
  const fresh = line !== "" && !old.has(marketingMarkOf(line));
  // the watch reads both languages; the client is sent their own
  return judge(env, ports, { talk: t, version: was.version },
    read(fresh ? marketingSupportSay(w!) : last),
    fresh ? { st, lang, words: w! } : undefined, !fresh);
}

type Send = { st: MarketingIntakeChatState; lang: "en" | "ar";
  words: MarketingSupportWords };

/** The watcher's reading of one message, kept on the talk; `add` sends
 * it where it passes. A draft that is no new message is not read. */
async function judge(env: Env, ports: MarketingWatchAfter, h: Held,
  input: MarketingWatchInput, add?: Send,
  none = false): Promise<"acted" | null> {
  const v = none ? { ok: false, lost: false, reason: "",
    words: "Nothing new was written." }
    : await ports.watch(input);
  const now = env.now();
  const passed = v.ok && !v.lost && v.words.trim() !== "";
  const filed = marketingTalkFile(h.talk, SENT + input.reply, now);
  if (!filed.ok) return null;
  const read = marketingTalkRead(filed.talk, filed.talk.asker, passed,
    v.words.trim() || v.reason.trim() || "Not passed.", now);
  if (!read.ok) return null;
  const w = await env.store.transaction(h.talk.client, async (tx) => {
    const talk = await tx.replace(h.talk.client, "consult", read.talk,
      h.version);
    if (!talk.ok) return marketingRefuse("store-failed", talk.message);
    if (!passed) return marketingOk({});
    if (add) {
      const bad = await say(tx, add, h.talk.asker, now);
      if (bad) return bad;
    }
    return closeAlarms(tx, h.talk, now);
  });
  return w.ok && passed ? "acted" : null;
}

type Tx = Parameters<Parameters<MarketingStore["transaction"]>[1]>[0];

/** The passed line into the chat, with its record on the safe road. */
async function say(tx: Tx, add: Send, by: string, now: string) {
  const chat = await tx.list(add.st.client, "intake-chat",
    (c) => c.order === add.st.order);
  const c = chat.ok ? chat.records[0] : undefined;
  // the client wrote meanwhile: nothing is sent over it
  if (!c?.record.safeRoad
    || c.record.turns.length !== add.st.turns.length) {
    return marketingRefuse("changed", "the chat moved on");
  }
  const passed = marketingSupportPassedBy(add.words, add.lang, by);
  const put = await tx.replace(add.st.client, "intake-chat", { ...c.record,
    safeRoad: { ...c.record.safeRoad, passed },
    turns: [...c.record.turns, ...marketingWordTurns("agent" as const,
      passed[add.lang], now)] }, c.version);
  return put.ok ? null : marketingRefuse("store-failed", put.message);
}

async function closeAlarms(tx: Tx, t: MarketingTalk, now: string) {
  const l = await tx.list(t.client, "alarm", (a) => a.kind === "talk-held"
    && a.subject.startsWith(`talk ${t.id}`) && a.answer === undefined
    && a.closedAt === undefined);
  if (!l.ok) return marketingRefuse("store-failed", l.message);
  for (const { record, version } of l.records) {
    const w = await tx.replace(t.client, "alarm",
      { ...record, closedAt: now }, version);
    if (!w.ok) return marketingRefuse("store-failed", w.message);
  }
  return marketingOk({});
}
