// The chat agent asks a colleague while the chat runs (LEDGER 5dp): an
// ordinary talk, opened from the reply's own fields, with no tool host.
// The colleague answers in its own task; a later turn of the chat, or
// the queue if the client is silent, confirms or refuses. Until then
// the client is told only what the agent knows, and nothing is signed.
import {
  MarketingAgentId, marketingDayPeriodKey,
  type MarketingIntakeChatState,
} from "@payroll/contract";
import {
  marketingSaid, marketingTalkAgain, marketingTalkConfirm,
  marketingTalkOpen, marketingTalkRefused, marketingTalkRuled,
  marketingTalkWaits, type MarketingTalk,
} from "@payroll/engine/marketing";
import { marketingOk, marketingRefuse, type MarketingStore } from "../ports";
import { marketingPeriodAt } from "./period-at";
import {
  MARKETING_CHAT_ASK, MARKETING_CHAT_SEAT,
} from "./talk-before-payment";
import { marketingTalkFollow } from "./talks";

/** The reply's two optional parts. */
export type MarketingChatAsks = {
  colleague?: { seat: string; question: string;
    points?: string[] | undefined } | undefined;
  talk?: { id: string; confirm: boolean; why: string } | undefined };

/** A talk as the chat agent is shown it. */
export type MarketingChatColleague = { id: string; seat: string;
  asked: string; answer?: string; confirmed: boolean;
  /** True where the agent confirms or refuses it in this reply. */
  yours: boolean };

export const MARKETING_COLLEAGUE_OPEN = "One point is still being "
  + "checked with a colleague. You can approve as soon as it is settled.";

const mine = (order: string) =>
  `${MARKETING_CHAT_ASK}${order}-`.replace(/[^\w.-]/g, "-");

async function talks(store: MarketingStore,
  st: MarketingIntakeChatState) {
  const l = await store.list(st.client, "consult", (c) =>
    c.asker === MARKETING_CHAT_SEAT && c.id.startsWith(mine(st.order)));
  if (!l.ok) throw new Error(l.message);
  return l.records;
}

const yours = (t: MarketingTalk) => t.state === "answered"
  && marketingTalkWaits(t).includes(MARKETING_CHAT_SEAT as never);

export async function marketingChatColleagues(store: MarketingStore,
  st: MarketingIntakeChatState): Promise<MarketingChatColleague[]> {
  return (await talks(store, st)).map(({ record: t }) => ({ id: t.id,
    seat: t.to, asked: t.question, confirmed: t.state === "confirmed",
    yours: yours(t),
    ...(t.answer === undefined ? {} : { answer: t.answer }) }));
}

/** Whether a talk of this order's chat is still open: no sign-off. */
export const marketingColleagueOpen = async (store: MarketingStore,
  st: MarketingIntakeChatState) =>
  (await talks(store, st)).some((x) => x.record.state !== "confirmed");

/** Why the reply's two parts cannot be taken, or null. */
export async function marketingColleagueFault(store: MarketingStore,
  st: MarketingIntakeChatState, a: MarketingChatAsks):
  Promise<string | null> {
  const seat = a.colleague?.seat;
  if (seat !== undefined && (seat === MARKETING_CHAT_SEAT
    || !MarketingAgentId.safeParse(seat).success)) {
    return `\`colleague.seat\`: no colleague is called ${seat}`;
  }
  if (a.colleague && a.colleague.question.trim() === "") {
    return "`colleague.question` asks nothing";
  }
  if (!a.talk) return null;
  const t = (await talks(store, st))
    .find((x) => x.record.id === a.talk!.id)?.record;
  if (!t || !yours(t)) return `\`talk\`: ${a.talk.id} does not wait for you`;
  return a.talk.why.trim() === "" ? "`talk.why` says nothing" : null;
}

function moved(t: MarketingTalk, m: NonNullable<MarketingChatAsks["talk"]>,
  at: string) {
  const why = marketingSaid(m.why);
  if (m.confirm) {
    return marketingTalkConfirm(t, MARKETING_CHAT_SEAT, why, at);
  }
  return marketingTalkRuled(t)
    ? marketingTalkRefused(t, MARKETING_CHAT_SEAT, why, at)
    : marketingTalkAgain(t, MARKETING_CHAT_SEAT, why, at);
}

function opened(st: MarketingIntakeChatState, n: number,
  c: NonNullable<MarketingChatAsks["colleague"]>, at: string):
  MarketingTalk {
  const asked = [c.question, ...(c.points ?? [])].join("\n- ");
  return { ...marketingTalkOpen({ id: `${mine(st.order)}${n}`,
    client: st.client, channel: "consult", opener: MARKETING_CHAT_SEAT,
    to: c.seat, question: marketingSaid(asked) }, at), order: st.order,
  service: st.service };
}

/** The kept reply's move and new question; why they were not kept. */
export async function marketingColleagueAsked(store: MarketingStore,
  st: MarketingIntakeChatState, a: MarketingChatAsks, at: string):
  Promise<string | null> {
  if (!a.colleague && !a.talk) return null;
  const had = await talks(store, st);
  const day = at.slice(0, 10);
  const period = await marketingPeriodAt(store, st.client, day)
    ?? marketingDayPeriodKey(day);
  const w = await store.transaction(st.client, async (tx) => {
    const held = had.find((x) => x.record.id === a.talk?.id);
    if (held && a.talk) {
      const m = moved(held.record, a.talk, at);
      if (!m.ok) return marketingRefuse("store-failed", m.why);
      const no = await marketingTalkFollow(tx, m.talk, held.version,
        { now: at, period });
      if (no) return no;
    }
    if (!a.colleague) return marketingOk({});
    const t = opened(st, had.length + 1, a.colleague, at);
    const made = await tx.create(st.client, "consult", t);
    const got = await tx.get(st.client, "consult", t.id);
    if (!made.ok || !got.ok) {
      return marketingRefuse("store-failed", "the question was not kept");
    }
    return await marketingTalkFollow(tx, got.record, got.version,
      { now: at, period }) ?? marketingOk({});
  });
  return w.ok ? null : w.message;
}
