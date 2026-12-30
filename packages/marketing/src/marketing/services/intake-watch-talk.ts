// The talk between the watch on a live conversation and the chat agent
// (the `intake-watch` channel of org/talk-channels.json). A refused reply
// opens it; the watch's pass on the rewrite confirms it. A second refusal
// sends the talk up: the manager rules and both confirm, in their own
// tasks, not in the chat. One matter is one talk: while it is not
// confirmed no second one is opened.
import {
  marketingDayPeriodKey, type MarketingIntakeChatState,
} from "@payroll/contract";
import {
  marketingSaid,
  marketingTalkAgain, marketingTalkAnswer, marketingTalkConfirm,
  marketingTalkOpen, marketingTalkRaise, type MarketingTalk,
} from "@payroll/engine/marketing";
import { marketingOk, marketingRefuse, type MarketingStore } from "../ports";
import { marketingPeriodAt } from "./period-at";
import { marketingTalkFollow } from "./talks";
import type { MarketingWatchVerdict } from "./intake-chat-watch";

const WATCH = "account-manager", CHAT = "client-onboarding";
/** The most the record holds of the question (400) and of a turn (600):
 * a longer one is told as cut. The reason stays whole on the safe road. */
const asked = (s: string) => marketingSaid(s);
const said = (s: string) => marketingSaid(s);
const mine = (order: string) => `watch-${order}-`.replace(/[^\w.-]/g, "-");

type Held = { talk: MarketingTalk; version: number };

async function pending(store: MarketingStore,
  st: MarketingIntakeChatState): Promise<{ held?: Held; n: number }> {
  const l = await store.list(st.client, "consult", (c) =>
    c.channel === "intake-watch" && c.id.startsWith(mine(st.order)));
  if (!l.ok) return { n: 0 };
  const r = l.records.find((x) => x.record.state !== "confirmed"
    && (x.record.service ?? st.service) === st.service);
  return { n: l.records.length,
    ...(r ? { held: { talk: r.record, version: r.version } } : {}) };
}

/** The talk after the watch's verdict on the reply `say`. */
function moved(st: MarketingIntakeChatState, held: Held | undefined,
  n: number, v: MarketingWatchVerdict, say: string, at: string):
  MarketingTalk | undefined {
  const passed = v.ok && !v.lost;
  if (!held) {
    // it holds its own order's delivery and no other
    return v.ok ? undefined : { ...marketingTalkOpen({
      id: `${mine(st.order)}${n + 1}`, client: st.client,
      channel: "intake-watch", opener: WATCH, to: CHAT,
      question: asked(v.reason || v.words) }, at), order: st.order,
    service: st.service };
  }
  // nothing is filled in: a move with no words of its own is not made
  const a = say.trim() === "" ? undefined
    : marketingTalkAnswer(held.talk, CHAT, said(say), at);
  const t = a?.ok ? a.talk : held.talk;
  const own = (passed ? v.words : v.reason || v.words).trim();
  if (own === "") return t;
  const m = passed ? marketingTalkConfirm(t, WATCH, said(own), at)
    : marketingTalkAgain(t, WATCH, said(own), at);
  if (!m.ok) throw new Error(`the watch's talk refused a move: ${m.why}`);
  return m.talk;
}

/** Keeps the talk of one reading; `up` sends it to the manager. Returns
 * why it could not be kept, or null. */
async function keep(store: MarketingStore,
  st: MarketingIntakeChatState, v: MarketingWatchVerdict, say: string,
  at: string, up: boolean): Promise<string | null> {
  const { held, n } = await pending(store, st);
  // it is with the manager: the chat and the watch add nothing to it
  if (held?.talk.ruler !== undefined) return null;
  let talk = moved(st, held, n, v, say, at);
  if (!talk) return null;
  const raised = up && talk.state !== "confirmed";
  if (raised) {
    const r = marketingTalkRaise(talk);
    if (!r.ok) return r.why;
    talk = r.talk;
  }
  const t = talk, day = at.slice(0, 10);
  // the reading is paid for: its talk is kept under the day's period
  const period = await marketingPeriodAt(store, st.client, day)
    .catch(() => null) ?? marketingDayPeriodKey(day);
  const w = await store.transaction(st.client, async (tx) => {
    let version = held?.version;
    if (version === undefined) {
      const c = await tx.create(st.client, "consult", t);
      if (!c.ok) return marketingRefuse("store-failed", c.message);
      const got = await tx.get(st.client, "consult", t.id);
      if (!got.ok) return marketingRefuse("store-failed", got.message);
      version = got.version;
    } else if (!raised) {
      const r = await tx.replace(st.client, "consult", t, version);
      return r.ok ? marketingOk({})
        : marketingRefuse("store-failed", r.message);
    }
    if (raised) {
      const f = await marketingTalkFollow(tx, t, version,
        { now: at, period });
      if (f) return f;
    }
    return marketingOk({});
  });
  return w.ok ? null : w.message;
}

/** What the chat does with the watch's verdict on the reply `say`, the
 * talk kept first. A second refusal goes up to the account manager; the
 * safe road is only for a client who is lost. */
export async function marketingWatched(store: MarketingStore,
  r: { cur: MarketingIntakeChatState; notice?: string | undefined;
    refused: number }, v: MarketingWatchVerdict | Error, say: string,
  at: string): Promise<"on" | "again" | "safe" | "stop"> {
  if (v instanceof Error) {
    r.notice = `the watcher failed: ${v.message}`;
    return "stop";
  }
  const safe = v.lost;
  const up = v.lost || (!v.ok && ++r.refused > 1);
  const why = await keep(store, r.cur, v, say, at, up);
  if (why !== null) {
    r.notice = `the talk with the watcher was not kept: ${why}`;
    return "stop";
  }
  if (v.ok && !v.lost) return "on";
  r.cur = { ...r.cur, ready: false };
  r.notice = v.lost ? v.reason
    : `your reply was not sent: ${v.reason}. Answer again.`;
  return safe ? "safe" : "again";
}
