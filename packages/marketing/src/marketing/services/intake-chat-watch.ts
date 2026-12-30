// The watch on a live conversation: before a reply reaches the client a
// second agent reads the talk and the reply. A reply it refuses goes
// back to the chat agent once, with the reason; refused again, or a
// client that is lost or angry, takes the safe road: one honest line,
// nothing sold, nothing charged, a record and a notice to our team.
import { HELD_TO } from "../../../../../tools/lib/held-to.mjs";
import { marketingWatchLang } from "./intake-watch-lang";
import {
  MARKETING_SIGNUP_SERVICES,
  type MarketingIntakeChatState, type MarketingIntakeService,
} from "@payroll/contract";
import { marketingIntakeSet } from "./intake-chat-sets";
import { marketingHeldAlarm } from "./talks-held";
import { marketingShown } from "./standing-row";
import type { MarketingStore } from "../ports";
import { marketingWordTurns } from "./chat-words";
import { statedSums, theirNumbers } from "../owner-terms-figures";

export type MarketingFigureSources = Record<"form" | "message" | "file",
  string[]>;
export type MarketingFigure = { sum: string;
  from: keyof MarketingFigureSources | "nowhere" };

const figuresOf = (reply: string, given: MarketingFigureSources):
MarketingFigure[] => statedSums(reply).map((sum) => {
  const n = [...theirNumbers([sum])];
  const from = (["form", "message", "file"] as const).find((k) => {
    const held = theirNumbers(given[k]);
    return n.every((v) => held.has(v));
  });
  return { sum, from: from ?? "nowhere" };
});

export type MarketingWatchInput = { client: string;
  service: MarketingIntakeService;
  /** The talk so far, the client's last words last. */
  turns: { from: "client" | "agent"; text: string }[];
  /** The reply about to be sent. */
  reply: string;
  brief: Record<string, string>; deliverables: string[];
  /** The sums of money code found in the reply, each with where the
   * client gave it; whether one is given as our price is the watch's to
   * judge (5ca). */
  figures: MarketingFigure[];
  /** True when the reply asks the client to approve and pay. */
  ready: boolean;
  /** True when this reply was rewritten after a refusal. */
  again: boolean;
  /** The services we sell today, by name. */
  sold: string[];
  /** A manager's ruling on an earlier reply, where one stands: the
   * reply passes only if it does what was ruled. */
  ruled?: string };
export type MarketingWatchVerdict = { ok: boolean;
  /** The client has given up, or is too angry to be sold to. */
  lost: boolean; reason: string;
  /** The watcher's own sentence on the reply it read; a rewrite is not
   * confirmed without it. */
  words: string };
export type MarketingWatchNotice = { client: string; order: string;
  service: MarketingIntakeService; reason: string; turn: number };
export type MarketingWatch = {
  read: (i: MarketingWatchInput) => Promise<MarketingWatchVerdict>;
  /** Tells our team that a conversation left the normal road. */
  notify: (n: MarketingWatchNotice) => Promise<void> };

const HONEST = { en: "I want to get this right for you, so I am passing "
  + "your request to a person on our team. Nothing is sold and nothing "
  + "is charged.",
ar: "أريد أن يكون طلبك صحيحًا، لذلك أحيله إلى أحد أفراد فريقنا. لم يُبَع "
  + "شيء ولن يُخصم أي مبلغ." };
export const MARKETING_SAFE_ROAD = "a person of our team has this "
  + "conversation now; nothing is sold and nothing is charged";

export const marketingSoldServices = (): string[] =>
  MARKETING_SIGNUP_SERVICES
    .map((s) => marketingIntakeSet(s as MarketingIntakeService).name.en);

export function marketingWatchInput(st: MarketingIntakeChatState,
  reply: string, again: boolean, given: MarketingFigureSources = {
    form: [], message: [], file: [] }): MarketingWatchInput {
  return { client: st.client, service: st.service, reply, again,
      figures: figuresOf(reply, given),
    turns: st.turns.map((t) => ({ from: t.from, text: t.text })),
    brief: st.brief, deliverables: st.deliverables?.list ?? [],
    ready: st.ready, sold: marketingSoldServices() };
}

/** The record of a conversation put on the safe road, and the line. */
export async function marketingSafeRoad(watch: MarketingWatch,
  st: MarketingIntakeChatState, reason: string, at: string):
  Promise<MarketingIntakeChatState> {
  const last = st.turns.filter((t) => t.from === "client").at(-1)?.text ?? "";
  const line = /[\u0600-\u06FF]/.test(last) ? HONEST.ar : HONEST.en;
  const turn = st.turns.length;
  const why = reason || "the watcher gave no reason";
  let told = true;
  try {
    await watch.notify({ client: st.client, order: st.order,
      service: st.service, reason: why, turn });
  } catch (e) {
    told = false;
    console.error(JSON.stringify({ event: "intake-safe-road-notice-failed",
      order: st.order, service: st.service,
      error: e instanceof Error ? e.message : "failed" }));
  }
  const { notice: _n, ...rest } = st;
  return { ...rest, ready: false, safeRoad: { at, reason: why, turn, told },
    turns: [...st.turns, ...marketingWordTurns("agent" as const, line, at)] };
}

/** The one row of a chat handed to a person: every pass names it so. */
export const marketingChatRowName = (st: { order: string;
  service: string }) =>
  `chat ${st.order}-${st.service}`.replace(/[^\w. -]/g, "-");

/** The team's row for a conversation on the safe road: the client's
 * message and why. One for the conversation; false where not filed. */
export function marketingSafeRoadRow(store: MarketingStore,
  st: MarketingIntakeChatState): Promise<boolean> {
  const road = st.safeRoad!;
  const said = st.turns.filter((t) => t.from === "client").at(-1)?.text;
  const name = marketingChatRowName(st);
  return marketingHeldAlarm(store, st.client, name, "your chat with us",
    marketingShown(`${name}: a person has this chat.`
      + (marketingWatchLang(st) === "ar" ? " This client writes in Arabic."
        : "") + ` Why: ${road.reason}. The client wrote: ${said ?? ""}`, 400),
    road.at, "chat", HELD_TO,
    undefined, undefined, undefined, st.order);
}
