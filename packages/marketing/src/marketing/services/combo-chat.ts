// The chat of a combined identity-and-website order (LEDGER 4rq, 4rl,
// 4ro): one concept is fixed for both services, once, and every later
// change belongs to one service and uses that service's own rounds.
// The agent decides the words; the code holds the gates: the concept is
// one of those shown, it is said back with its headline, a yes confirms
// only what was said back, one filing for each yes, a second concept is
// refused (the change goes to a service, as a round), a round of one
// service never spends the other's, a fact of the client's own uses no
// round, and no price is ever said (4ro: the owner sets prices).
// Either half can stand alone: a change for a service the order does
// not hold is refused in plain words. The order's records are a plain
// door (a record under a collection and a key), as the service keeps.
import {
  marketingAnsweringTurns, marketingFiledFor, marketingHolding,
  marketingRepliedWith,
  marketingUnfiled,
}
  from "./chat-once";
import type { MarketingDeclared } from "@payroll/contract";
import { marketingReadSaid, type MarketingSecondSeat }
  from "./consent-said";
import { marketingCardRefusal } from "./card-words";
import {
  marketingChatHeard, marketingChatSilent, marketingNoTry,
} from "./chat-silence";
import {
  marketingSaidFor, marketingWords, marketingWordTurns,
} from "./chat-words";
import { marketingChatClean } from "./intake-chat-fields";
import {
  marketingOk, marketingRefuse, type MarketingAnswer, type MarketingPorts,
} from "../ports";

export type ComboHalf = "logo" | "website";
export const COMBO_HALVES: readonly ComboHalf[] = ["logo", "website"];

/** One concept as the agent sees it. */
export type ComboShown = { id: string; headline: string; idea: string };
export type ComboBy = { kind: "client"; id: string };
export type ComboConcept = ComboShown & { said: string; by: ComboBy;
  at: string };
export type ComboChange = { half: ComboHalf; matter: "taste" | "fact";
  change: string; said: string; by: ComboBy; at: string;
  answers?: string[] };

/** The combined order: the member order of each service it holds, the
 * one concept, and the changes asked (each belongs to one service). */
export type ComboRecord = { id: string; client: string;
  orders: Partial<Record<ComboHalf, string>>; concept?: ComboConcept;
  changes: ComboChange[]; openedAt: string };

export interface ComboRecords {
  get<T>(collection: string, key: string): Promise<T | undefined>;
  put(collection: string, key: string, value: unknown): Promise<void>;
}

type Pending = { kind: "concept"; concept: string; headline: string;
  idea: string; at: string }
  | { kind: "change"; half: ComboHalf; matter: "taste" | "fact";
    change: string; at: string };
export type ComboChatState = { turns: { from: "client" | "agent";
  text: string; at: string; answers?: string[] }[]; pending?: Pending;
  notice?: string; silences?: number };

export type ComboAgentInput = {
  turns: { from: "client" | "agent"; text: string }[];
  pending?: Pending | undefined;
  concepts: readonly ComboShown[];
  /** The concept already fixed for both services, if any. */
  fixed?: string | undefined;
  /** The services this order holds, and the rounds each has left. */
  left: Partial<Record<ComboHalf, number>>;
  notice?: string | undefined;
};
export type ComboAgentTurn = {
  /** What the client's message said of pictures or pages. */
  consent?: MarketingDeclared | undefined;
  say: string; concept?: string | undefined;
  change?: { half: ComboHalf; matter: "taste" | "fact"; text: string }
  | undefined; confirmed?: boolean | undefined;
  withdrawn?: boolean | undefined };
export type ComboAgent = (i: ComboAgentInput) => Promise<ComboAgentTurn>;

export type ComboChatDeps = { records: ComboRecords;
  ports: Pick<MarketingPorts, "clock" | "store">; agent: ComboAgent;
  tries?: number; second?: MarketingSecondSeat | undefined;
  /** The client messages the turn's words are, when the host names
   * them: the client's turns are marked with them. */
  saying?: (() => string[] | undefined) | undefined;
  /** The client messages the turn's reply answers: one reply to them is
   * stored. */
  answers?: (() => string[] | undefined) | undefined; };
type Answer = MarketingAnswer<{ say: string; filed?: "concept" | "change" },
  string>;
const MAX_CHANGE = 600;
const ASKS = /[?؟]/;
// money words and figures, English and Arabic: the chat never says one
const PRICE = new RegExp("\\b(aed|dhs?|dirhams?|prices?|priced|pricing"
  + "|costs?|costing|fees?|usd|charges?|charged)\\b|[$€£]"
  + "|\\d\\s*(aed|د\\.إ)|د\\.إ|درهم|دراهم|سعر|أسعار|اسعار|رسوم|تكلفة"
  + "|تكاليف|كلفة|ثمن|تسعير", "i");

// honest work on a page that holds prices: it sets and tells none
const PAGE_WORK = new RegExp("\\b(?:price|pricing)[\\s-](?:list|tag|page"
  + "|section|table|menu|column|label)s?\\b|\\b(?:remove|hide|delete"
  + "|move|show)\\s+(?:the\\s+|all\\s+)?(?:menu\\s+|product\\s+)?"
  + "prices?\\b(?!\\s+(?:of|for|is))|(?:قائمة|جدول|صفحة|قسم|خانة)\\s+"
  + "(?:ال)?[أا]سعار|(?:أزل|احذف|إزالة|حذف|أخف|إخفاء)\\s+(?:ال)?[أا]سعار",
  "gi");

/** Whether the words set or tell a price. */
const saysPrice = (say: string) => PRICE.test(say.replace(PAGE_WORK, " "));

/** The rounds each service of the order has left. */
export function comboRoundsLeft(c: ComboRecord,
  limits: Record<ComboHalf, number>): Partial<Record<ComboHalf, number>> {
  const out: Partial<Record<ComboHalf, number>> = {};
  for (const h of COMBO_HALVES) {
    if (c.orders[h] === undefined) continue;
    const used = c.changes.filter((x) => x.half === h
      && x.matter === "taste").length;
    out[h] = Math.max(0, limits[h] - used);
  }
  return out;
}

/** Why the code refuses a turn; null when it stands. */
function judge(t: ComboAgentTurn, i: ComboAgentInput): string | null {
  const say = marketingWords(t.say);
  if (say === "") return "say is empty";
  if (saysPrice(say)) return "no money is said here: what we charge is "
    + "not the chat's to name";
  if (t.concept !== undefined) return judgeConcept(t, say, i);
  if (t.change !== undefined) return judgeChange(t, say, i);
  if (t.confirmed === true) return judgeYes(i);
  if (t.withdrawn === true) return null;
  return ASKS.test(say) ? null : "a turn that files nothing asks the "
    + "client a question; never answer a wish for more with a refusal";
}

/** A yes confirms only what was said back, and only if it still
 * stands: the concept is not yet fixed, the rounds are not used. */
function judgeYes(i: ComboAgentInput): string | null {
  const p = i.pending;
  if (!p) return "nothing was said back to be confirmed";
  if (p.kind === "concept") {
    return i.fixed === undefined ? null : "the concept is already fixed";
  }
  return p.matter === "taste" && i.left[p.half] === 0
    ? `the ${p.half} rounds are used` : null;
}

function judgeConcept(t: ComboAgentTurn, say: string,
  i: ComboAgentInput): string | null {
  const c = i.concepts.find((x) => x.id === t.concept);
  if (!c) return "name the concept by one of the ids shown";
  if (i.fixed !== undefined) return "one concept for both services is "
    + "already fixed: a change goes to one service, as a round";
  if (t.confirmed === true) return "one filing for each yes: say the "
    + "concept back first, and file it after the client confirms";
  if (!say.toLowerCase().includes(c.headline.toLowerCase())) {
    return "say the concept back with its headline, and say it is for "
      + "both services";
  }
  return ASKS.test(say) ? null : "ask the client whether to go ahead";
}

function judgeChange(t: ComboAgentTurn, say: string,
  i: ComboAgentInput): string | null {
  const ch = t.change!;
  // the agent's word is not trusted: a matter that is neither would
  // file a change that spends no round
  if (ch.matter !== "taste" && ch.matter !== "fact") {
    return "the change is a matter of taste or a fact: say which";
  }
  const text = marketingChatClean(ch.text);
  if (text === "" || text.length > MAX_CHANGE) {
    return `the change is 1 to ${MAX_CHANGE} characters`;
  }
  if (i.left[ch.half] === undefined) {
    return `this order has no ${ch.half} service: say so in plain words`;
  }
  const both = Object.keys(i.left).length === 2;
  if (both && i.fixed === undefined) return "fix the one concept first";
  if (ch.matter === "taste" && i.left[ch.half] === 0) {
    return `the ${ch.half} rounds are used: say so; the other service's `
      + "rounds are its own";
  }
  if (t.confirmed === true) return "one filing for each yes: say the "
    + "change back first";
  if (!say.toLowerCase().includes(text.toLowerCase())) {
    return "say the change back word for word and name the service";
  }
  return ASKS.test(say) ? null : "ask the client whether to go ahead";
}

export function marketingComboChat(d: ComboChatDeps) {
  const stamp = async () => {
    const n = await d.ports.clock.now();
    return n.ok ? n.instant : null;
  };
  const pend = (t: ComboAgentTurn, at: string,
    shown: readonly ComboShown[]): Pending | undefined => {
    const c = shown.find((x) => x.id === t.concept);
    if (c) return { kind: "concept", concept: c.id, headline: c.headline,
      idea: c.idea, at };
    return t.change ? { kind: "change", half: t.change.half,
      matter: t.change.matter, at,
      change: marketingChatClean(t.change.text) } : undefined;
  };

  /** The client says something; the agent answers. A concept or a
   * change is filed here, on the client's yes, and nowhere else. */
  async function reply(client: string, id: string, words: string,
    by: ComboBy, ctx: { concepts: readonly ComboShown[];
      limits: Record<ComboHalf, number> }): Promise<Answer> {
    const card = marketingCardRefusal(words);
    if (card) return card;
    const at = await stamp();
    const said = marketingWords(words);
    if (!at || said === "") return marketingRefuse("empty", "say something");
    const combo = await d.records.get<ComboRecord>("combo-order",
      `${client}/${id}`);
    if (!combo) return marketingRefuse("no-order", "no such order");
    const st = (await d.records.get<ComboChatState>("combo-chat",
      `${client}/${id}`)) ?? { turns: [] };
    const given = marketingRepliedWith(st.turns, d.answers?.());
    if (given) return marketingOk({ say: given });
    const turns = [...st.turns, ...marketingHolding(marketingWordTurns(
      "client" as const, said, at), d.saying?.())];
    // on file before anything reads it
    await d.records.put("combo-chat", `${client}/${id}`,
      { ...st, turns });
    return turn({ combo, st: { ...st, turns }, by, at,
      said: marketingSaidFor(said), ctx });
  }

  async function turn(x: { combo: ComboRecord; st: ComboChatState;
    by: ComboBy; at: string; said: string;
    ctx: { concepts: readonly ComboShown[];
      limits: Record<ComboHalf, number> } }): Promise<Answer> {
    const { combo, st, ctx } = x;
    let notice: string | undefined;
    for (let n = 0; n < (d.tries ?? 3); n++) {
      const input: ComboAgentInput = { turns: st.turns,
        pending: st.pending, concepts: ctx.concepts,
        fixed: combo.concept?.id, notice,
        left: comboRoundsLeft(combo, ctx.limits) };
      const t = await d.agent(input).catch((e: unknown) =>
        e instanceof Error ? e : new Error(String(e)));
      // no answer is no try: counted, and the client's words stay
      if (t instanceof Error && marketingNoTry(t)) return silent(x, t);
      if (t instanceof Error) { notice = t.message; break; }
      // a no said here counts like one said anywhere
      await marketingReadSaid({ ...d.ports, second: d.second },
        { client: combo.client, chat: `combo-chat/${combo.id}`, at: x.at,
          words: st.turns.filter((l) => l.from === "client").at(-1)?.text
            ?? "", first: t.consent });
      const j = judge(t, input);
      if (j !== null) { notice = j; continue; }
      return conclude({ ...x, t });
    }
    await d.records.put("combo-chat", `${combo.client}/${combo.id}`,
      { ...st, notice: (notice ?? "no turn") });
    return marketingRefuse("agent-refused", notice ?? "no turn");
  }

  async function silent(x: { combo: ComboRecord; st: ComboChatState;
    at: string }, fault: Error): Promise<Answer> {
    const { combo, st } = x;
    const s = await marketingChatSilent(d.ports.store, combo.client,
      `combo/${combo.id}`, st.silences, fault, x.at);
    await d.records.put("combo-chat", `${combo.client}/${combo.id}`,
      { ...st, silences: s.silences });
    return s.refusal;
  }

  async function conclude(x: { combo: ComboRecord; st: ComboChatState;
    t: ComboAgentTurn; by: ComboBy; at: string; said: string;
    ctx: { concepts: readonly ComboShown[] } }): Promise<Answer> {
    const { combo, st, t, by, at, said } = x;
    const say = marketingWords(t.say);
    const next: ComboChatState = { turns: marketingAnsweringTurns([
      ...st.turns, ...marketingWordTurns("agent", say, at)],
    d.answers?.()) };
    const p = st.pending;
    let filed: "concept" | "change" | undefined;
    if (t.confirmed === true && p) {
      filed = await file(combo, p, by, at, said);
    } else if (t.withdrawn !== true) {
      // a question on the way keeps what was said back standing
      const q = pend(t, at, x.ctx.concepts) ?? p;
      if (q) next.pending = q;
    }
    await d.records.put("combo-chat", `${combo.client}/${combo.id}`, next);
    await marketingChatHeard(d.ports.store, combo.client,
      `combo/${combo.id}`, st.silences, at);
    return marketingOk({ say, ...(filed ? { filed } : {}) });
  }

  async function file(combo: ComboRecord, p: Pending, by: ComboBy,
    at: string, said: string): Promise<"concept" | "change"> {
    if (p.kind === "concept") {
      combo.concept = { id: p.concept, headline: p.headline,
        idea: p.idea, said, by, at };
    } else if (!marketingFiledFor(combo.changes, d.answers?.(),
      (c) => c.change === p.change)) {
      const answers = marketingUnfiled(combo.changes, d.answers?.());
      combo.changes.push({ half: p.half, matter: p.matter,
        change: p.change, said, by, at,
        ...(answers?.length ? { answers } : {}) });
    }
    await d.records.put("combo-order", `${combo.client}/${combo.id}`,
      combo);
    return p.kind;
  }

  return { reply, state: (client: string, id: string) =>
    d.records.get<ComboChatState>("combo-chat", `${client}/${id}`) };
}

export type ComboChatService = ReturnType<typeof marketingComboChat>;
