// The chat that takes a change to a built site (LEDGER 4lo, 4lq, 4lc).
// The agent turns what the client says into one request, says it back,
// and the request is recorded only when the client confirms it in a
// later message. The agent decides the words; the code holds the
// gates: a built site not yet approved, rounds left, one request for
// each confirmed message, and a confirmation only of what was said
// back. The form on the job page comes to the same recording function.
import type { MarketingAdjustChat } from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingAnswer, type MarketingPorts,
} from "../ports";
import {
  marketingAdjustmentRefusal, MARKETING_ADJUSTMENT_ROUNDS,
} from "./job-adjust";
import { marketingAdjustmentAsked } from "./job-delivery";
import { marketingChatClean } from "./intake-chat-fields";

/** What the agent is given at each turn. */
export type MarketingAdjustAgentInput = {
  turns: { from: "client" | "agent"; text: string }[];
  /** What it last said back and the client has not yet confirmed. */
  pending?: string | undefined;
  roundsLeft: number;
  /** Why its last try was refused. */
  notice?: string | undefined;
};
/** One turn: what the client reads, the request it says back (the one
 * change, in its own words), and whether the client's last message
 * confirms the pending request. */
export type MarketingAdjustAgentTurn = { say: string;
  request?: string | undefined; confirmed?: boolean | undefined;
  /** The client dropped the pending request. */
  withdrawn?: boolean | undefined };
export type MarketingAdjustAgent =
  (i: MarketingAdjustAgentInput) => Promise<MarketingAdjustAgentTurn>;

type Ports = Pick<MarketingPorts, "store" | "clock">;
export type MarketingAdjustChatDeps = { ports: Ports;
  agent: MarketingAdjustAgent; tries?: number;
  /** The rounds the order allows; the shared default when absent. */
  rounds?: number };
type Answer = MarketingAnswer<{ say: string; round?: number },
  string>;

const MAX_REQUEST = 600;

/** The code's judgement of one turn, or why it is refused. */
function judge(t: MarketingAdjustAgentTurn, pending: string | undefined):
string | null {
  const say = marketingChatClean(t.say, 4000);
  if (say === "") return "say is empty";
  if (t.request !== undefined) {
    const r = marketingChatClean(t.request, MAX_REQUEST + 1);
    if (r === "" || r.length > MAX_REQUEST) {
      return `the request is 1 to ${MAX_REQUEST} characters`;
    }
    if (t.confirmed === true) return "one request for each confirmed "
      + "message: say the new one back first, and record it after the "
      + "client confirms it";
    if (!say.toLowerCase().includes(r.toLowerCase())) {
      return "say the request back to the client in `say`, word for word";
    }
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
  const save = async (c: MarketingAdjustChat, had: number | null) => {
    const w = had === null ? await store.create(c.client, "adjust-chat", c)
      : await store.replace(c.client, "adjust-chat", c, had);
    return w.ok ? null : marketingRefuse("store-failed", w.message);
  };

  /** The client says something; the agent answers. A confirmed
   * request is recorded here and nowhere else in the chat. */
  async function reply(client: string, job: string, words: string,
    by: { kind: "client"; id: string }): Promise<Answer> {
    const at = await stamp();
    const said = marketingChatClean(words, 4000);
    if (!at || said === "") return marketingRefuse("empty", "say something");
    const no = await marketingAdjustmentRefusal(store, client, job,
      d.rounds);
    if (no) return marketingRefuse(no.code, no.message);
    const used = await store.list(client, "job-adjustment",
      (x) => x.jobNumber === job);
    const left = (d.rounds ?? MARKETING_ADJUSTMENT_ROUNDS)
      - (used.ok ? used.records.length : 0);
    const had = await store.get(client, "adjust-chat", job);
    const base: MarketingAdjustChat = had.ok ? had.record
      : { client, jobNumber: job, turns: [] };
    const st: MarketingAdjustChat = { ...base, turns: [...base.turns,
      { from: "client", text: said, at }] };
    return advance(st, had.ok ? had.version : null, by, at, left);
  }

  async function advance(st: MarketingAdjustChat, version: number | null,
    by: { kind: "client"; id: string }, at: string, left: number):
  Promise<Answer> {
    let notice: string | undefined;
    for (let n = 0; n < (d.tries ?? 3); n++) {
      const t = await d.agent({ turns: st.turns.map((x) => ({ from: x.from,
        text: x.text })), pending: st.pending?.request,
      roundsLeft: left, notice }).catch((e: unknown) =>
        e instanceof Error ? e : new Error(String(e)));
      if (t instanceof Error) {
        notice = `the agent failed: ${t.message}`.slice(0, 400);
        break;
      }
      const bad = judge(t, st.pending?.request);
      if (bad) { notice = bad; continue; }
      return conclude(st, version, t, by, at);
    }
    const held: MarketingAdjustChat = { ...st,
      notice: (notice ?? "no turn").slice(0, 1200) };
    const w = await save(held, version);
    return w ?? marketingRefuse("agent-refused", held.notice ?? "");
  }

  async function conclude(st: MarketingAdjustChat, version: number | null,
    t: MarketingAdjustAgentTurn, by: { kind: "client"; id: string },
    at: string): Promise<Answer> {
    const say = marketingChatClean(t.say, 4000);
    let next: MarketingAdjustChat = { ...st,
      turns: [...st.turns, { from: "agent", text: say, at }] };
    delete (next as { notice?: string }).notice;
    let round: number | undefined;
    if (t.confirmed === true && st.pending) {
      const r = await marketingAdjustmentAsked({ store, now: () => at },
        st.client, st.jobNumber, by, st.pending.request, d.rounds);
      if (!r.ok) return r;
      round = r.round;
      delete (next as { pending?: unknown }).pending;
    } else if (t.withdrawn === true) {
      delete (next as { pending?: unknown }).pending;
    } else if (t.request !== undefined) {
      next = { ...next, pending: { at,
        request: marketingChatClean(t.request, MAX_REQUEST) } };
    }
    const w = await save(next, version);
    return w ?? marketingOk({ say, ...(round ? { round } : {}) });
  }

  return { reply,
    state: (client: string, job: string) =>
      store.get(client, "adjust-chat", job) };
}

export type MarketingAdjustChatService =
  ReturnType<typeof marketingAdjustChat>;
