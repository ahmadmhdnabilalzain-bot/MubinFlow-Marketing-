// The watch's talk after a manager ruled against (LEDGER 4rm, 5ca), once
// a tick: what the client was really sent is read by the watcher with
// the ruling before it; where it does not pass, the chat agent writes
// one more line in the client's language, sent only if the watch
// passes it and recorded on the safe road. Once per alarm, never after
// the client has written; then it waits. The talk reads its own chat,
// a line is bought once, a seat that gave nothing is asked again on the
// common clock, and one talk's fault stops no other. A hand-over with no
// ruling to take is woken from here too (intake-watch-late.ts).
import { marketingApart } from "./record-apart";
import { marketingSpoken } from "@payroll/contract";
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
  marketingWatchDue, marketingWatchFailed, marketingWatchKeep,
  marketingWatchKept, type MarketingWatchLine,
} from "./intake-watch-kept";
import { marketingWatchLang } from "./intake-watch-lang";
import { marketingWatchLate } from "./intake-watch-late";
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
  /** The chat agent's line in both languages; null where none. */
  write: (i: { input: MarketingWatchInput; ruled: string;
    lang: "en" | "ar"; refused: string[] }) =>
    Promise<MarketingSupportWords | null> };
type Env = { store: MarketingStore; now: () => string };
type Held = { talk: MarketingTalk; version: number };
const SENT = "reply: ";

/** Every ruled watch talk of every client, taken one step. */
export async function marketingWatchAfter(env: Env,
  ports: MarketingWatchAfter):
  Promise<{ acted: number; held: number; failed: number }> {
  const out = { acted: 0, held: 0, failed: 0 };
  const all = await env.store.operatorViewClientIds();
  if (!all.ok) throw new Error(all.message);
  for (const client of all.clients) {
    await marketingApart({ ...env, holder: client }, client,
      { kind: "watch", id: client }, async () => {
      const l = await env.store.list(client, "consult", (c) =>
        c.channel === "intake-watch" && marketingTalkDue(c));
      if (!l.ok) throw new Error(l.message);
      for (const r of l.records) {
        const talk = r.record;
        if (!marketingWatchDue(talk, env.now())) continue;
        try {
          const got = await step(env, ports, { talk, version: r.version });
          if (got) out[got] += 1;
        } catch (e) {
          out.failed += 1;
          await failed(env, talk, e);
        }
      }
      await marketingWatchLate(env, ports, client, out);
      });
  }
  return out;
}

/** The fault on record, so the clock holds the next asking; told once. */
async function failed(env: Env, t: MarketingTalk, e: unknown) {
  const got = await env.store.get(t.client, "consult", t.id);
  if (!got.ok) throw new Error(got.message);
  const w = await env.store.replace(t.client, "consult",
    marketingWatchFailed(got.record, env.now()), got.version);
  if (!w.ok) throw new Error(w.message);
  // a draft our own review holds (4ts) is said to be that
  const held = (e as { heldDraft?: unknown } | null)?.heldDraft === true;
  await hold(env, t, `${held ? "the line's draft is held by our review"
    : "a seat of the watch gave nothing"} (${
    e instanceof Error ? e.message : String(e)}); it is asked again`);
}

async function hold(env: Env, t: MarketingTalk, why: string) {
  if (!await marketingTalkHeldAlarm(env.store, t.client, t,
    `${why}; the order is held`, env.now())) {
    throw new Error(`nobody was told of ${t.id}`);
  }
  return "held" as const;
}

/** The talk's note kept; the record as it now is. */
async function note(env: Env, h: Held, talk: MarketingTalk): Promise<Held> {
  const w = await env.store.replace(talk.client, "consult", talk,
    h.version);
  if (!w.ok) throw new Error(w.message);
  return { talk, version: w.version };
}

/** The chat the talk names; an old talk names none, so only one may be. */
async function chatOf(env: Env, t: MarketingTalk) {
  const l = await env.store.list(t.client, "intake-chat", (c) =>
    c.order === t.order
    && (t.service === undefined || c.service === t.service));
  if (!l.ok) throw new Error(l.message);
  return l.records.length === 1 ? l.records[0]!.record : undefined;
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
  const st = await chatOf(env, t);
  if (!st) return hold(env, t, "its chat is not there");
  const h = { talk: t, version: was.version };
  const sent = st.turns.at(-1);
  if (spent(t)) return hold(env, t, "no message that does what was ruled");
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
    return judge(env, ports, h, read(last));
  }
  const since = st.safeRoad?.turn ?? st.turns.length - 1;
  if (st.turns.slice(since + 1).some((x) => x.from === "client")) {
    return hold(env, t, "the client has written since; the chat agent answers");
  }
  return another(env, ports, h, { st, read, last, ruled, refused, old });
}

type More = { st: MarketingIntakeChatState; last: string; ruled: string;
  read: (reply: string) => MarketingWatchInput; refused: string[];
  old: Set<string> };

/** One more message: the kept line where one stands, else a new one. A
 * passed line waits, unbought again, until the safe road is open. */
async function another(env: Env, ports: MarketingWatchAfter, h: Held,
  m: More): Promise<"acted" | "held" | null> {
  const { st } = m;
  let line = marketingWatchKept(h.talk);
  // words the client wrote after it was drafted make it stale
  if (line && (m.old.has(marketingMarkOf(line.said ?? ""))
    || st.turns.slice(line.turn).some((x) => x.from === "client"))) {
    line = undefined;
  }
  if (line?.passed) {
    return st.safeRoad ? send(env, h, st, line) : "held";
  }
  if (!line) {
    const lang = marketingWatchLang(st);
    const w = await ports.write({ input: m.read(""), ruled: m.ruled, lang,
      refused: m.refused });
    const said = w?.[lang].trim() ?? "";
    if (said === "" || m.old.has(marketingMarkOf(said))) {
      return judge(env, ports, h, m.read(m.last), undefined, true);
    }
    line = { ...w!, lang, turn: st.turns.length,
      said: marketingSupportSay(w!) };
    h = await note(env, h, marketingWatchKeep(h.talk, line, env.now()));
  }
  // the watch reads both languages; the client is sent their own
  return judge(env, ports, h, m.read(marketingSupportSay(line)),
    { st, line });
}

type Send = { st: MarketingIntakeChatState; line: MarketingWatchLine };

/** The watcher's reading of one message, kept on the talk; `add` sends
 * it where it passes, or keeps it where the road is shut. A draft that
 * is no new message is not read. */
async function judge(env: Env, ports: MarketingWatchAfter, h: Held,
  input: MarketingWatchInput, add?: Send,
  none = false): Promise<"acted" | "held" | null> {
  const v = none ? { ok: false, lost: false, reason: "",
    words: "Nothing new was written." }
    : await ports.watch(input);
  // marks are no words: a watcher that gives only those gave nothing
  const empty = !marketingSpoken(v.words);
  if (v.ok && empty) throw new Error("the watcher gave no words");
  const passed = v.ok && !v.lost;
  // kept before anything is sent: a send that fails is never bought again
  if (passed && add) {
    h = await note(env, h, marketingWatchKeep(h.talk,
      { ...add.line, passed: true }, env.now()));
    if (!add.st.safeRoad) {
      return hold(env, h.talk, "the passed line waits for the safe road");
    }
  }
  return file(env, h, input.reply,
    { passed, words: (empty ? v.reason : v.words).trim() || "Not passed." },
    add);
}

/** The passed line, its reading long filed, now that the road is open. */
async function send(env: Env, h: Held, st: MarketingIntakeChatState,
  line: MarketingWatchLine) {
  return file(env, h, marketingSupportSay(line),
    { passed: true, words: "It does what was ruled." }, { st, line });
}

async function file(env: Env, h: Held, reply: string,
  v: { passed: boolean; words: string },
  add?: Send): Promise<"acted" | null> {
  const now = env.now();
  const filed = marketingTalkFile(h.talk, SENT + reply, now);
  if (!filed.ok) return null;
  const read = marketingTalkRead(filed.talk, filed.talk.asker, v.passed,
    v.words, now);
  if (!read.ok) return null;
  const w = await env.store.transaction(h.talk.client, async (tx) => {
    const talk = await tx.replace(h.talk.client, "consult", read.talk,
      h.version);
    if (!talk.ok) return marketingRefuse("store-failed", talk.message);
    if (!v.passed) return marketingOk({});
    if (add) {
      const bad = await say(tx, add, h.talk.asker, now);
      if (bad) return bad;
    }
    return closeAlarms(tx, h.talk, now);
  });
  // the client wrote meanwhile is no fault; anything else is, and waits
  if (!w.ok && w.code !== "changed") {
    throw new Error(`the line was not sent: ${w.message}`);
  }
  return w.ok && v.passed ? "acted" : null;
}

type Tx = Parameters<Parameters<MarketingStore["transaction"]>[1]>[0];

/** The passed line into the chat, with its record on the safe road. */
async function say(tx: Tx, add: Send, by: string, now: string) {
  const chat = await tx.list(add.st.client, "intake-chat",
    (c) => c.order === add.st.order && c.service === add.st.service);
  const c = chat.ok ? chat.records[0] : undefined;
  // the client wrote meanwhile: nothing is sent over it
  if (!c?.record.safeRoad
    || c.record.turns.length !== add.st.turns.length) {
    return marketingRefuse("changed", "the chat moved on");
  }
  const { line } = add;
  const passed = marketingSupportPassedBy({ en: line.en, ar: line.ar },
    line.lang, by);
  const put = await tx.replace(add.st.client, "intake-chat", { ...c.record,
    safeRoad: { ...c.record.safeRoad, passed },
    turns: [...c.record.turns, ...marketingWordTurns("agent" as const,
      passed[line.lang], now)] }, c.version);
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
