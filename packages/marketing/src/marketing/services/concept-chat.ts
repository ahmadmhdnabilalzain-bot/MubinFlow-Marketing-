// The chat about the concepts (LEDGER 4rq): after the client sees the
// five (and, once, a second five) there is no third set. When it
// hesitates, rejects or asks for more, the agent acts as a senior
// salesperson would: it asks what is missing, reads the answer, names
// the closest concept and the exact change, and says it back. Only after
// the client's yes in a later message is one `concept-adjust` filed. The
// agent decides the words; the code holds the gates: the concept is one
// of those shown, the change is said back word for word, a yes confirms
// only what was said back, one filing for each yes, and a turn that
// files nothing asks a question, so a client who wants more is never
// answered with a flat refusal.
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
  marketingSaidFor, marketingWords, marketingWordTurns,
} from "./chat-words";
import {
  marketingChatClean,
} from "./intake-chat-fields";
import type {
  MarketingConceptAdjustment, MarketingConceptChat,
} from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingAnswer, type MarketingPorts,
} from "../ports";

/** One concept as the agent sees it. */
export type MarketingConceptShown = { id: string; headline: string;
  idea: string; set: 1 | 2 };

/** What the agent is given at each turn. */
export type MarketingConceptAgentInput = {
  /** Pictures of theirs: `consent` speaks of every one. */
  pictures?: string[] | undefined;
  /** The client's other talks, their own words (5bz). */
  earlier?: string | undefined;
  turns: { from: "client" | "agent"; text: string }[];
  /** What it last said back and the client has not yet confirmed. */
  pending?: { concept: string; change: string } | undefined;
  concepts: readonly MarketingConceptShown[];
  /** Sets of five made so far; there is no third (LEDGER 4rq). */
  setsMade: number;
  /** The concept the client picked and it is picked
   * (LEDGER 4rn, 4rk): changes stay within it. */
  lockedTo?: string | undefined;
  notice?: string | undefined;
};
export type MarketingConceptAgentTurn = { say: string;
  request?: { concept: string; change: string } | undefined;
  confirmed?: boolean | undefined; withdrawn?: boolean | undefined;
  consent?: MarketingDeclared | undefined };
export type MarketingConceptAgent =
  (i: MarketingConceptAgentInput) => Promise<MarketingConceptAgentTurn>;

type Ports = Pick<MarketingPorts, "store" | "clock">;
export type MarketingConceptChatDeps = { ports: Ports;
  agent: MarketingConceptAgent; tries?: number;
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
  answers?: (() => string[] | undefined) | undefined; };
type Answer = MarketingAnswer<{ say: string; adjustment?: number },
  string>;
const MAX_CHANGE = 600;
const ASKS = /[?؟]/;

/** Why the code refuses a turn; null when it stands. */
function judge(t: MarketingConceptAgentTurn,
  pending: { concept: string; change: string } | undefined,
  shown: readonly MarketingConceptShown[],
  lockedTo?: string): string | null {
  // LEDGER 4rn, 4rk: a locked pick is not changed for another concept
  const locked = (c: string | undefined) => lockedTo === undefined
    || c === undefined || c === lockedTo ? null
    : `the pick is locked: a change stays within ${lockedTo}`;
  const say = marketingWords(t.say);
  if (say === "") return "say is empty";
  if (t.request !== undefined) {
    const change = marketingChatClean(t.request.change);
    if (change === "" || change.length > MAX_CHANGE) {
      return `the change is 1 to ${MAX_CHANGE} characters`;
    }
    if (!shown.some((c) => c.id === t.request?.concept)) {
      return "name the concept by one of the ids shown: an adjustment "
        + "is of one concept the client has seen";
    }
    const other = locked(t.request.concept);
    if (other) return other;
    if (t.confirmed === true) return "one filing for each yes: say the "
      + "new change back first, and file it after the client confirms";
    if (!say.toLowerCase().includes(change.toLowerCase())) {
      return "say the change back to the client in `say`, word for word, "
        + "with the concept's headline, and ask whether to go ahead";
    }
    return ASKS.test(say) ? null : "ask the client whether to go ahead";
  }
  if (t.confirmed === true) {
    return pending ? locked(pending.concept)
      : "nothing was said back to be confirmed";
  }
  if (t.withdrawn === true) return null;
  return ASKS.test(say) ? null : "a turn that files nothing asks the "
    + "client a question: what is missing, which concept is closest, or "
    + "whether to go ahead; never answer a wish for more with a refusal";
}

export function marketingConceptChat(d: MarketingConceptChatDeps) {
  const store = d.ports.store;
  const stamp = async () => {
    const n = await d.ports.clock.now();
    return n.ok ? n.instant : null;
  };
  const save = async (chat: MarketingConceptChat, had: number | null) => {
    const c = { ...chat, turns: marketingAnsweringTurns(chat.turns,
      d.answers?.()) };
    const w = had === null ? await store.create(c.client, "concept-chat", c)
      : await store.replace(c.client, "concept-chat", c, had);
    return w.ok ? null : marketingRefuse("store-failed", w.message);
  };
  const filed = async (client: string, job: string) => {
    const l = await store.list(client, "concept-adjustment",
      (r) => r.jobNumber === job);
    return l.ok ? l.records.map((x) => x.record) : [];
  };
  /** Files what was said back, once: a yes given again, after the chat
   * could not be saved, finds the one already filed. */
  const file = async (st: MarketingConceptChat,
    p: NonNullable<MarketingConceptChat["pending"]>,
    by: { kind: "client"; id: string }, at: string, said: string) => {
    const all = await filed(st.client, st.jobNumber);
    const had = all.find((r) => r.askedAt === p.at
      && r.concept === p.concept && r.change === p.change);
    if (had) return marketingOk({ n: had.n });
    const rec: MarketingConceptAdjustment = { client: st.client,
      jobNumber: st.jobNumber, n: all.length + 1, kind: "concept-adjust",
      concept: p.concept, change: p.change, said, by, at, askedAt: p.at };
    const w = await store.create(st.client, "concept-adjustment", rec);
    return w.ok ? marketingOk({ n: rec.n })
      : marketingRefuse("store-failed", w.message);
  };

  /** The client says something; the agent answers. An adjustment is
   * filed here, on the client's yes, and nowhere else. */
  async function reply(client: string, job: string, words: string,
    by: { kind: "client"; id: string },
    ctx: { concepts: readonly MarketingConceptShown[]; setsMade: number;
      lockedTo?: string | undefined }):
  Promise<Answer> {
    const card = marketingCardRefusal(words);
    if (card) return card;
    const at = await stamp();
    const said = at ? marketingWordTurns("client" as const, words, at) : [];
    if (!at || said.length === 0) {
      return marketingRefuse("empty", "say something");
    }
    const had = await store.get(client, "concept-chat", job);
    if (marketingUnread(had)) {
      return marketingRefuse("store-failed", "the chat cannot be read");
    }
    const base: MarketingConceptChat = had.ok ? had.record
      : { client, jobNumber: job, turns: [] };
    const given = marketingRepliedWith(base.turns, d.answers?.());
    if (given) return marketingOk({ say: given });
    const st: MarketingConceptChat = { ...base,
      turns: d.heard ? base.turns : [...base.turns,
        ...marketingHolding(said, d.saying?.())] };
    let version = had.ok ? had.version : null;
    if (!d.heard) {
      // on file before anything reads it
      const w = await save(st, version);
      if (w) return w;
      const now = await store.get(client, "concept-chat", job);
      version = now.ok ? now.version : version;
    }
    let notice: string | undefined;
    const earlier = await marketingEarlierTalks(store,
      { client: client, own: `concepts, job ${job}` },
      st.turns
        .filter((x) => x.from === "client")
        .at(-1)?.text);
    for (let n = 0; n < (d.tries ?? 3); n++) {
      const t = await d.agent({ ...(earlier ? { earlier } : {}),
        pictures: await marketingPictureNames(d.ports, st.client),
        turns: st.turns.map((x) => ({ from: x.from,
        text: x.text })), pending: st.pending
        ? { concept: st.pending.concept, change: st.pending.change }
        : undefined, concepts: ctx.concepts, setsMade: ctx.setsMade,
      ...(ctx.lockedTo ? { lockedTo: ctx.lockedTo } : {}),
      notice }).catch((e: unknown) =>
        e instanceof Error ? e : new Error(String(e)));
      if (t instanceof Error && marketingNoTry(t)) {
        const s = await marketingChatSilent(store, st.client,
          `concept/${st.jobNumber}`, st.silences, t, at);
        const w = await save({ ...st, silences: s.silences }, version);
        return w ?? s.refusal;
      }
      if (t instanceof Error) {
        notice = `the agent failed: ${t.message}`;
        break;
      }
      const j = judge(t, st.pending, ctx.concepts, ctx.lockedTo);
      if (j !== null) { notice = j; continue; }
      await marketingReadSaid({ ...d.ports, second: d.second },
        { client: st.client, chat: `concept-chat/${st.jobNumber}`, at: at,
          words: words, first: t.consent });
      return conclude(st, version, t, by, at, marketingSaidFor(words));
    }
    const held: MarketingConceptChat = { ...st,
      notice: (notice ?? "no turn") };
    const w = await save(held, version);
    return w ?? marketingRefuse("agent-refused", held.notice ?? "");
  }

  async function conclude(st: MarketingConceptChat, version: number | null,
    t: MarketingConceptAgentTurn, by: { kind: "client"; id: string },
    at: string, said: string): Promise<Answer> {
    const say = marketingWords(t.say);
    const next: MarketingConceptChat = { ...st,
      turns: [...st.turns, ...marketingWordTurns("agent", say, at)] };
    delete (next as { notice?: string }).notice;
    let n: number | undefined;
    if (t.confirmed === true && st.pending) {
      const made = await file(st, st.pending, by, at, said);
      if (!made.ok) return made;
      n = made.n;
      delete (next as { pending?: unknown }).pending;
    } else if (t.withdrawn === true) {
      delete (next as { pending?: unknown }).pending;
    } else if (t.request !== undefined) {
      next.pending = { concept: t.request.concept, at,
        change: marketingChatClean(t.request.change) };
    }
    const { silences: _s, ...kept } = next;
    const w = await save(kept, version);
    if (!w) {
      await marketingChatHeard(store, st.client,
        `concept/${st.jobNumber}`, st.silences, at);
    }
    return w ?? marketingOk({ say, ...(n ? { adjustment: n } : {}) });
  }

  return { reply, state: (client: string, job: string) =>
    store.get(client, "concept-chat", job) };
}

export type MarketingConceptChatService =
  ReturnType<typeof marketingConceptChat>;
