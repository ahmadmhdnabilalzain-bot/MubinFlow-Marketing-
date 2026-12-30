// The chat that takes a change to a built site (LEDGER 4lo, 4lq, 4lc).
// The agent turns what the client says into one request, says it back,
// and the request is recorded only when the client confirms it in a
// later message. The agent decides the words; the code holds the
// gates: a built site not yet approved, rounds left, one request for
// each confirmed message, and a confirmation only of what was said
// back. The form on the job page comes to the same recording function.
import {
  marketingAnsweringTurns, marketingHolding, marketingRepliedWith,
}
  from "./chat-once";
import { marketingPictureNames } from "./consent-pictures";
import { marketingReadSaid, type MarketingSecondSeat }
  from "./consent-said";
import type { MarketingDeclared } from "@payroll/contract";
import { marketingEarlierTalks } from "./intake-chat-history";
import { marketingCardRefusal } from "./card-words";
import {
  marketingChatHeard, marketingChatSilent, marketingNoTry,
} from "./chat-silence";
import { marketingUnread } from "./common";
import {
  MARKETING_ROUNDS_TEXT, marketingClientBoth, marketingRoundLine,
  type MarketingAdjustChat,
} from "@payroll/contract";
import { marketingRevisionCheck } from "@payroll/engine/marketing";
import {
  marketingOk, marketingRefuse, type MarketingAnswer, type MarketingPorts,
} from "../ports";
import {
  marketingAdjustmentRefusal, marketingRoundsLeft,
  MARKETING_ADJUSTMENT_ROUNDS,
} from "./job-adjust";
import {
  marketingRequestRoutingOpen, MARKETING_OUTSIDE_ORDER,
} from "./job-request-routing";
import { marketingAdjustmentAsked } from "./job-delivery";
import {
  marketingSaidFor, marketingWords, marketingWordTurns,
} from "./chat-words";
import { marketingChatClean } from "./intake-chat-fields";

/** What the agent is given at each turn. */
export type MarketingAdjustAgentInput = {
  /** Pictures of theirs: `consent` speaks of every one. */
  pictures?: string[] | undefined;
  /** The client's other talks, their own words (5bz). */
  earlier?: string | undefined;
  turns: { from: "client" | "agent"; text: string }[];
  /** What it last said back and the client has not yet confirmed. */
  pending?: string | undefined;
  roundsLeft: number;
  /** The delivered items a point may name as its target. */
  delivered: readonly string[];
  /** Why its last try was refused. */
  notice?: string | undefined;
};
/** One turn: what the client reads, the request it says back (the one
 * change, in its own words), and whether the client's last message
 * confirms the pending request. */
export type MarketingAdjustAgentTurn = { say: string;
  request?: string | undefined;
  /** The points of the request: the delivered item and the change. */
  points?: { target: string; change: string; kind?: string | undefined }[]
  | undefined; confirmed?: boolean | undefined;
  /** The client dropped the pending request. */
  withdrawn?: boolean | undefined;
  consent?: MarketingDeclared | undefined };
export type MarketingAdjustAgent =
  (i: MarketingAdjustAgentInput) => Promise<MarketingAdjustAgentTurn>;

type Ports = Pick<MarketingPorts, "store" | "clock">;
export type MarketingAdjustChatDeps = { ports: Ports;
  agent: MarketingAdjustAgent; tries?: number;
  /** Reads the client's words alone, for consent. */
  second?: MarketingSecondSeat | undefined;
  /** The record already holds these words (a turn tried again): they
   * are not written a second time (5bz). */
  heard?: boolean;
  /** The client messages the turn's reply answers, when the host
   * names them: one reply to them is stored. */
  /** The client messages the turn's words are, when the host names
   * them: the client's turns are marked with them. */
  saying?: (() => string[] | undefined) | undefined;
  answers?: (() => string[] | undefined) | undefined;
  /** The rounds the order includes; the shared default (two,
   * LEDGER 4qr) when absent, and never more than two. */
  rounds?: number;
  /** The delivered items of the build a point may name. */
  delivered?: readonly string[] };
type Answer = MarketingAnswer<{ say: string; round?: number;
  requestRouting?: number }, string>;

/** The parts of a website a change may name, unless the host gives the
 * build's own. */
export const MARKETING_WEBSITE_PARTS = ["website", "header", "footer",
  "home page", "about page", "contact page", "services page", "menu",
  "gallery", "colours", "fonts", "text", "photos", "logo", "forms",
  "buttons", "banner"] as const;

const MAX_REQUEST = 600;

type Route = { route: "revision" | "request-routing"; reason?: string };

/** The code's judgement of one turn: why it is refused, or the route
 * its request takes (LEDGER 4qr): a revision round when the
 * feedback is clear and workable, else a paid new order. */
/** The client's own words of the message that asked the change. */
function askedIn(st: MarketingAdjustChat, at: string | undefined) {
  const words = st.turns.filter((x) => x.from === "client" && x.at === at)
    .map((x) => x.text).join(" ");
  return words ? marketingSaidFor(words) : undefined;
}

function judge(t: MarketingAdjustAgentTurn, pending: string | undefined,
  delivered: readonly string[], left: number): string | Route | null {
  const say = marketingWords(t.say);
  if (say === "") return "say is empty";
  if (t.request !== undefined) {
    const r = marketingChatClean(t.request);
    if (r === "" || r.length > MAX_REQUEST) {
      return `the request is 1 to ${MAX_REQUEST} characters`;
    }
    if (t.confirmed === true) return "one request for each confirmed "
      + "message: say the new one back first, and record it after the "
      + "client confirms it";
    if (!say.toLowerCase().includes(r.toLowerCase())) {
      return "say the request back to the client in `say`, word for word";
    }
    const c = marketingRevisionCheck({ points: t.points ?? [], delivered,
      roundsLeft: left });
    if (c.verdict === "clarify") return "the feedback is not clear and "
      + `workable (${c.vague.join(", ")}): ask the client for specific `
      + "points on a delivered item, and do not set `request` yet";
    if (c.verdict === "no-round") return "the rounds are used: take no "
      + "request";
    return c.verdict === "start" ? { route: "revision" }
      : { route: "request-routing", reason: "not a revision" };
  }
  if (t.confirmed === true && !pending) {
    return "nothing was said back to be confirmed";
  }
  return null;
}

export function marketingAdjustChat(d: MarketingAdjustChatDeps) {
  const store = d.ports.store;
  const stamp = async () => {
    const n = await d.ports.clock.now();
    return n.ok ? n.instant : null;
  };
  const save = async (chat: MarketingAdjustChat, had: number | null) => {
    const c = { ...chat, turns: marketingAnsweringTurns(chat.turns,
      d.answers?.()) };
    const w = had === null ? await store.create(c.client, "adjust-chat", c)
      : await store.replace(c.client, "adjust-chat", c, had);
    return w.ok ? null : marketingRefuse("store-failed", w.message);
  };

  const heard = (client: string, job: string, had: number | undefined,
    at: string) => marketingChatHeard(store, client, `adjust/${job}`, had,
    at);

  /** Keeps the reply, which ends any silence and closes its row. */
  async function answered(st: MarketingAdjustChat,
    next: MarketingAdjustChat, version: number | null, at: string) {
    const { silences: _s, ...kept } = next;
    const w = await save(kept, version);
    if (!w) await heard(st.client, st.jobNumber, st.silences, at);
    return w;
  }

  /** The client says something; the agent answers. A confirmed
   * request is recorded here and nowhere else in the chat. */
  async function reply(client: string, job: string, words: string,
    by: { kind: "client"; id: string }): Promise<Answer> {
    const card = marketingCardRefusal(words);
    if (card) return card;
    const at = await stamp();
    const said = at ? marketingWordTurns("client" as const, words, at) : [];
    if (!at || said.length === 0) {
      return marketingRefuse("empty", "say something");
    }
    // a round these words filed already does not refuse their own reply
    const filed = await store.list(client, "job-adjustment",
      (x) => x.jobNumber === job);
    const mine = filed.ok && filed.records.some((x) => x.record.answers
      ?.some((a) => d.answers?.()?.includes(a)));
    const no = mine ? null : await marketingAdjustmentRefusal(store,
      client, job, d.rounds);
    if (no && no.code !== "rounds-used") {
      const g = await store.get(client, "adjust-chat", job);
      await heard(client, job, g.ok ? g.record.silences : 0, at);
      return marketingRefuse(no.code, no.message);
    }
    const left = await marketingRoundsLeft(store, client, job,
      d.rounds ?? MARKETING_ADJUSTMENT_ROUNDS);
    const had = await store.get(client, "adjust-chat", job);
    if (marketingUnread(had)) {
      return marketingRefuse("store-failed", "the chat cannot be read");
    }
    const base: MarketingAdjustChat = had.ok ? had.record
      : { client, jobNumber: job, turns: [] };
    const given = marketingRepliedWith(base.turns, d.answers?.());
    if (given) return marketingOk({ say: given });
    const st: MarketingAdjustChat = { ...base,
      turns: d.heard ? base.turns : [...base.turns,
        ...marketingHolding(said, d.saying?.())] };
    let version = had.ok ? had.version : null;
    if (!d.heard) {
      // on file before anything reads it
      const w = await save(st, version);
      if (w) return w;
      const now = await store.get(client, "adjust-chat", job);
      version = now.ok ? now.version : version;
    }
    if (no) return used(st, version, at);
    return advance(st, version, by, at, left);
  }

  /** A third request is not taken as a round (LEDGER 4qr): the client
   * is told so in a plain, polite line, with no price (LEDGER 4qq). */
  async function used(st: MarketingAdjustChat, version: number | null,
    at: string): Promise<Answer> {
    const say = marketingClientBoth(MARKETING_ROUNDS_TEXT.used);
    const next: MarketingAdjustChat = { ...st,
      turns: [...st.turns, { from: "agent", text: say, at }] };
    delete (next as { pending?: unknown }).pending;
    const w = await answered(st, next, version, at);
    return w ?? marketingOk({ say });
  }

  async function advance(st: MarketingAdjustChat, version: number | null,
    by: { kind: "client"; id: string }, at: string, left: number):
  Promise<Answer> {
    let notice: string | undefined;
    const earlier = await marketingEarlierTalks(d.ports.store,
      { client: st.client, own: `changes, job ${st.jobNumber}` },
      st.turns
        .filter((x) => x.from === "client")
        .at(-1)?.text);
    for (let n = 0; n < (d.tries ?? 3); n++) {
      const t = await d.agent({ ...(earlier ? { earlier } : {}),
        pictures: await marketingPictureNames(d.ports, st.client),
        turns: st.turns.map((x) => ({ from: x.from,
        text: x.text })), pending: st.pending?.request,
      roundsLeft: left,
      delivered: d.delivered ?? MARKETING_WEBSITE_PARTS,
      notice }).catch((e: unknown) =>
        e instanceof Error ? e : new Error(String(e)));
      if (t instanceof Error && marketingNoTry(t)) {
        const s = await marketingChatSilent(store, st.client,
          `adjust/${st.jobNumber}`, st.silences, t, at);
        const w = await save({ ...st, silences: s.silences }, version);
        return w ?? s.refusal;
      }
      if (t instanceof Error) {
        notice = `the agent failed: ${t.message}`;
        break;
      }
      const j = judge(t, st.pending?.request,
        d.delivered ?? MARKETING_WEBSITE_PARTS, left);
      if (typeof j === "string") { notice = j; continue; }
      await marketingReadSaid({ ...d.ports, second: d.second },
        { client: st.client, chat: `adjust-chat/${st.jobNumber}`, at: at,
          words: st.turns.filter((x) => x.from === "client").at(-1)?.text
            ?? "", first: t.consent });
      return conclude(st, version, t, j, by, at);
    }
    const held: MarketingAdjustChat = { ...st,
      notice: (notice ?? "no turn") };
    const w = await save(held, version);
    return w ?? marketingRefuse("agent-refused", held.notice ?? "");
  }

  async function conclude(st: MarketingAdjustChat, version: number | null,
    t: MarketingAdjustAgentTurn, j: Route | null,
    by: { kind: "client"; id: string }, at: string): Promise<Answer> {
    let say = marketingWords(t.say);
    const first = !st.turns.some((x) => x.from === "agent");
    if (first) say += ` ${marketingClientBoth(
      MARKETING_ROUNDS_TEXT.included)}`;
    let next: MarketingAdjustChat = { ...st,
      turns: [...st.turns, ...marketingWordTurns("agent", say, at)] };
    delete (next as { notice?: string }).notice;
    let round: number | undefined;
    let requestRouting: number | undefined;
    const env = { store, now: () => at };
    if (t.confirmed === true && st.pending) {
      if (st.pending.route === "request-routing") {
        const r = await marketingRequestRoutingOpen(env, by, {
          client: st.client, job: st.jobNumber,
          answers: d.answers?.(),
          request: st.pending.request, reason: st.pending.reason
            === "not a revision" ? "not-a-revision" : "second-adjustment" });
        if (!r.ok) return r;
        requestRouting = r.n;
        const line = marketingClientBoth(MARKETING_OUTSIDE_ORDER);
        next = { ...next, turns: [...next.turns,
          { from: "agent", text: line, at }] };
        say += ` ${line}`;
      } else {
        const r = await marketingAdjustmentAsked(env, st.client,
          st.jobNumber, by, st.pending.request, d.rounds, undefined,
          d.answers?.(), askedIn(st, st.pending.at));
        if (!r.ok) return r;
        round = r.round;
        const l = marketingRoundLine(r.round);
        say += ` ${l.ar === l.en ? l.en : `${l.en} / ${l.ar}`}.`;
        next = { ...next, turns: [...st.turns,
          ...marketingWordTurns("agent", say, at)] };
      }
      delete (next as { pending?: unknown }).pending;
    } else if (t.withdrawn === true) {
      delete (next as { pending?: unknown }).pending;
    } else if (t.request !== undefined) {
      next = { ...next, pending: { at, route: j?.route ?? "revision",
        ...(j?.reason ? { reason: j.reason } : {}),
        request: marketingChatClean(t.request) } };
    }
    const w = await answered(st, next, version, at);
    return w ?? marketingOk({ say, ...(round ? { round } : {}),
      ...(requestRouting ? { requestRouting } : {}) });
  }

  return { reply,
    state: (client: string, job: string) =>
      store.get(client, "adjust-chat", job) };
}

export type MarketingAdjustChatService =
  ReturnType<typeof marketingAdjustChat>;
