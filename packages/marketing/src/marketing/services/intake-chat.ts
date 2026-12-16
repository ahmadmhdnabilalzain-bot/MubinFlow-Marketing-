// The intake chat (LEDGER 4lm steps 1 to 3, 4le): a conversation in
// which the client-onboarding agent asks one question at a time until
// the required fields of the service are answered. The agent decides
// what to ask; the code holds the gates: one question a turn, only
// allowed values, the survey of the client's own site when an address
// is given, the site's findings put to the client and answered, no
// hand-over while anything required is empty, and the client's own
// confirmation before the intake is signed.
import {
  MarketingIntakeChatState, type MarketingSignedIntake,
  type MarketingSignupService, type MarketingSiteFinding,
} from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingPorts,
} from "../ports";
import {
  marketingChatApply, type MarketingIntakeAgentTurn,
} from "./intake-chat-apply";
import {
  marketingChatClean, marketingChatMissing, marketingChatProblems,
  marketingChatSpecs,
} from "./intake-chat-fields";
import { marketingSignIntake } from "./intake-chat-sign";
import { marketingStudyOf } from "./intake-chat-study";
import { marketingKeepRecord } from "./survey-keep";
import type { SurveyOptions } from "./survey";

/** What the agent is given at each turn. */
export type MarketingIntakeAgentInput = {
  state: MarketingIntakeChatState;
  required: { field: string; means: string; allowed?: readonly string[];
    answered: boolean }[];
  openFindings: MarketingSiteFinding[];
  /** Why the agent's last try was refused, if it was. */
  notice?: string;
};

/** The agent that holds the chat: a person's words in, a turn out. */
export type MarketingIntakeAgent =
  (i: MarketingIntakeAgentInput) => Promise<MarketingIntakeAgentTurn>;

type Ports = Pick<MarketingPorts, "store" | "files" | "clock" | "site"
  | "publicFigures">;
export type MarketingIntakeChatDeps = { ports: Ports;
  agent: MarketingIntakeAgent; survey?: SurveyOptions;
  /** Tries the agent gets for one reply before it is refused. */
  tries?: number };

const stamp = async (p: Ports) => {
  const n = await p.clock.now();
  return n.ok ? n.instant : null;
};

function inputOf(st: MarketingIntakeChatState, notice?: string):
MarketingIntakeAgentInput {
  const open = new Set(marketingChatMissing(st));
  return { state: st, required: marketingChatSpecs(st).map((s) => ({
    field: s.field, means: s.means, ...(s.allowed ? { allowed: s.allowed }
      : {}), answered: !open.has(s.field) })),
  openFindings: (st.study?.findings ?? []).filter((f) =>
    f.ask && f.resolved === undefined),
  ...(notice ? { notice } : {}) };
}

export function marketingIntakeChat(d: MarketingIntakeChatDeps) {
  const load = (client: string) => d.ports.store.get(client,
    "intake-chat", client);
  const save = (st: MarketingIntakeChatState) => d.ports.store.transaction(
    st.client, (tx) => marketingKeepRecord(tx, st.client, "intake-chat",
      st, st.client));
  const say = (st: MarketingIntakeChatState) =>
    st.turns.at(-1)?.from === "agent" ? st.turns.at(-1)!.text : "";

  /** Runs the agent until a turn passes the gates, then keeps it. */
  async function advance(st0: MarketingIntakeChatState) {
    let cur = st0; let notice = st0.notice;
    for (let n = 0; n < (d.tries ?? 4); n++) {
      const at = await stamp(d.ports);
      if (!at) return marketingRefuse("no-clock", "no clock");
      const t = await d.agent(inputOf(cur, notice)).catch((e: unknown) =>
        e instanceof Error ? e : new Error(String(e)));
      if (t instanceof Error) {
        notice = `the agent failed: ${t.message}`.slice(0, 400);
        break;
      }
      const a = marketingChatApply(cur, t, at);
      if (!a.ok) { notice = a.problems.join("; ").slice(0, 400); continue; }
      cur = a.state; notice = undefined;
      if (a.site) {
        cur = { ...cur, study: await marketingStudyOf(d.ports, cur.client,
          a.site, d.survey) };
        continue;
      }
      const next = { ...cur, turns: [...cur.turns, { from: "agent" as const,
        text: marketingChatClean(t.say, 2000), at }] };
      delete (next as { notice?: string }).notice;
      return keep(next);
    }
    const held = { ...cur, ready: false,
      notice: (notice ?? "the agent gave no turn").slice(0, 400) };
    const w = await save(held);
    return marketingRefuse("agent-refused", w.ok ? held.notice
      : w.message);
  }

  async function keep(st: MarketingIntakeChatState) {
    const w = await save(st);
    return w.ok ? marketingOk({ state: st, say: say(st) })
      : marketingRefuse("store-failed", w.message);
  }

  return {
    /** Opens the chat of an order; the agent asks the first question. */
    async start(i: { client: string; order: string;
      service: MarketingSignupService }) {
      const at = await stamp(d.ports);
      if (!at) return marketingRefuse("no-clock", "no clock");
      if ((await load(i.client)).ok) {
        return marketingRefuse("exists", "the chat of this client is open");
      }
      const st = MarketingIntakeChatState.parse({ client: i.client,
        order: i.order, service: i.service, status: "open", ready: false,
        turns: [], answers: {}, extras: {}, study: null, startedAt: at });
      return advance(st);
    },
    /** The client says something; the agent answers. */
    async reply(client: string, words: string) {
      const held = await load(client);
      if (!held.ok) return marketingRefuse("no-chat", "no chat is open");
      const st = held.record;
      const said = marketingChatClean(words, 2000);
      const at = await stamp(d.ports);
      if (st.status !== "open") {
        return marketingRefuse("closed", "the client has confirmed");
      }
      if (said === "" || !at) return marketingRefuse("empty", "say something");
      return advance({ ...st, turns: [...st.turns,
        { from: "client", text: said, at }] });
    },
    /** The agent tries again after it was refused. */
    async resume(client: string) {
      const held = await load(client);
      if (!held.ok) return marketingRefuse("no-chat", "no chat is open");
      return advance(held.record);
    },
    state: (client: string) => load(client),
    /** The client confirms what was collected; the gate must be open. */
    async confirm(client: string) {
      const held = await load(client);
      const at = await stamp(d.ports);
      if (!held.ok || !at) return marketingRefuse("no-chat", "no chat");
      const st = held.record;
      const problems = marketingChatProblems(st);
      if (st.status !== "open" || !st.ready || problems.length > 0) {
        return marketingRefuse("not-ready", ["the intake is not ready",
          ...problems].join("; "));
      }
      return keep({ ...st, status: "confirmed", confirmedAt: at,
        turns: [...st.turns, { from: "client", text: "I confirm.", at }] });
    },
    /** Signs the intake of a confirmed chat and keeps it as a file. */
    async handOver(client: string) {
      const held = await load(client);
      const at = await stamp(d.ports);
      if (!held.ok || !at) return marketingRefuse("no-chat", "no chat");
      const s = marketingSignIntake(held.record, at);
      if (!s.ok) return marketingRefuse("not-ready", s.problems.join("; "));
      const f = await d.ports.files.put(client, { purpose: "evidence",
        extension: "json", bytes: new TextEncoder().encode(
          JSON.stringify(s.signed, null, 2)) });
      if (!f.ok) return marketingRefuse("store-failed", f.message);
      const w = await save({ ...held.record, status: "handed-over" });
      return w.ok ? marketingOk({ signed: s.signed as MarketingSignedIntake,
        ref: f.ref }) : marketingRefuse("store-failed", w.message);
    },
  };
}

/** The chat service. */
export type MarketingIntakeChat = ReturnType<typeof marketingIntakeChat>;
