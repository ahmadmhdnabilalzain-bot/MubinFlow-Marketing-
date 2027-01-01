// The team queue's talks (the one rule, engine talks.ts): the seat whose
// matter it is opened it, the senior seat that decided answered it, and
// only the raiser's own words confirm it. Kept with the client's other
// talks, so delivery is held while one is open. A no after a ruling is
// ruled on again, three rulings at most; a silent seat gets three askings
// in all. Then the talk holds, no seat is called and the account manager
// is told once. No talk closes without each side's own confirmation.
import { marketingSpoken } from "@payroll/contract";
import { marketingTalkWoken } from "./talks-wake";
import {
  marketingSaid, marketingTalkPointed, marketingTalkSentBack,
  marketingTalkSentWhy,
  marketingTakeBackRead, marketingTalkTakeBack, marketingTalkTakeBackOwed,
  marketingTalkTakeBackQuestion,
  marketingTalkActed, marketingTalkAgain, marketingTalkAnswer,
  marketingTalkConfirm, marketingTalkDue, marketingTalkEvent,
  marketingTalkSides,
  marketingTalkNoDue, marketingTalkNoes, marketingTalkOpen,
  marketingTalkRefused, marketingTalkRule, marketingTalkRuled,
  marketingTalkSilent, marketingTalkUnclear, marketingTalkUnheard,
  MARKETING_TALK_FAILED,
  marketingTalkVague, marketingTalkWaits,
  marketingTalkCalled, marketingTalkCallEnded, marketingTalkNotYet,
  type MarketingTalk, type MarketingTalkMove,
} from "@payroll/engine/marketing";
import { marketingOk, type MarketingStore } from "../ports";
import {
  marketingHolding, marketingPointsAsk, marketingPointsHoles,
  type MarketingMove,
} from "@payroll/contract/holding";
import { marketingKeyedId } from "./common";
import {
  marketingHeldAlarm, marketingHeldOver, marketingTalkHeldAlarm,
} from "./talks-held";

/** What the seats say, in their own words; null when a seat gave nothing
 * to act on. `fact` is what was done: filed as an event, never as a
 * seat's words. */
export type MarketingTeamSeats = {
  /** The senior seat answers again, or the ruler rules; a ruling says
   * too whether the decision it rules on stands. */
  decide(t: MarketingTalk, seat: string):
    Promise<{ words: string; fact?: string; stands?: boolean;
      points?: unknown } | null>;
  confirm(t: MarketingTalk, seat: string):
    Promise<{ settled: boolean; words: string; points?: unknown } | null>;
  /** The manager's raw reply to the take-back question. */
  takeBack?: (t: MarketingTalk, question: string) => Promise<unknown>;
};

/** The seat answered but what it decided could not be done: no fault of
 * the seat's, so it is not counted and the next turn tries again. */
export class MarketingTeamActFailed extends Error {}

export const marketingTeamTalkId = (client: string, key: string,
  filed: string): string =>
  marketingKeyedId("consult", client, "team", key, filed);

/** A matter as a talk, made once for one filing. The matter is what the
 * queue's code recorded, so it opens as an event and quotes no seat;
 * answered when the decider gave words, open when nothing is decided. */
export async function marketingTeamTalkOpen(store: MarketingStore, i: {
  client: string; key: string; filed: string; raiser: string;
  decider: string; matter: string; words?: string | undefined;
  fact: string; now: string; points?: unknown }):
  Promise<boolean> {
  const id = marketingTeamTalkId(i.client, i.key, i.filed);
  const t = marketingTalkEvent(marketingTalkPointed(marketingTalkOpen({
    id, client: i.client,
    channel: "team-queue", opener: i.raiser, to: i.decider,
    event: "answerer", question: marketingSaid(i.matter, i.decider),
    ...i.words === undefined ? {} : { answered: marketingSaid(i.words,
      i.decider) } }, i.now), i.decider, i),
  i.decider, marketingSaid(i.fact, i.decider), i.now);
  const r = await store.transaction(i.client, async (tx) => {
    const had = await tx.get(i.client, "consult", id);
    if (had.ok) return marketingOk({});
    const w = await tx.create(i.client, "consult", t);
    return w.ok ? marketingOk({}) : w;
  });
  return r.ok;
}

/** A seat's reply that lacked a point: `why` goes back to it. */
type Lacks = { lacks: string[]; reply?: string };
type Vague = { vague: string };
const vague = (x: unknown): x is Vague => typeof x === "object"
  && x !== null && "vague" in x;

/** `call` asked for the points of `move`, with what its last reply
 * lacked; the reply only where it holds them all. */
async function pointedReply<T>(t: MarketingTalk, who: string,
  move: MarketingMove,
  call: () => Promise<T>): Promise<T | Lacks> {
  const got = await marketingHolding(
    marketingPointsAsk(move, marketingTalkSentWhy(t, who)), call);
  const lacks = got === null ? [] : marketingPointsHoles(move, got);
  if (!lacks.length) return got;
  const words = (got as { words?: unknown }).words;
  return { lacks, ...(typeof words === "string" ? { reply: words } : {}) };
}
const lacking = (x: unknown): x is Lacks => typeof x === "object"
  && x !== null && "lacks" in x;

/** A decision as the answer or the ruling, what was done beside it. */
async function decided(t: MarketingTalk, who: MarketingTalk["asker"],
  seats: MarketingTeamSeats, now: string):
  Promise<MarketingTalkMove | Lacks | Vague | null> {
  const rules = !(t.state === "open" && t.ruler === undefined);
  const said = await pointedReply(t, who, rules ? "ruling" : "answering",
    () => seats.decide(t, who));
  if (lacking(said)) return said;
  if (said === null || !marketingSpoken(said.words)) return null;
  if (rules && typeof said.stands !== "boolean") return { vague: said.words };
  const m = rules
    ? marketingTalkRule(t, who, marketingSaid(said.words, who), now,
      said.stands)
    : marketingTalkAnswer(t, who, marketingSaid(said.words, who), now);
  if (!m.ok) return m;
  const talk = marketingTalkPointed(m.talk, who, said);
  return { ok: true, talk: said.fact === undefined ? talk
    : marketingTalkEvent(talk, who, marketingSaid(said.fact, who), now) };
}

/** The next move of `t` by `who`; null when the seat gave nothing or
 * could not be asked, "undone" when its decision failed to be done. */
async function moveOf(t: MarketingTalk, who: MarketingTalk["asker"],
  seats: MarketingTeamSeats, now: string):
  Promise<MarketingTalkMove | Lacks | Vague | "undone" | "held" | "key"
    | "failed" | null> {
  try {
    if (marketingTalkTakeBackOwed(t) && who === t.ruler) {
      const back = await pointedReply(t, who, "takeback",
        async () => marketingTakeBackRead(await seats.takeBack?.(t,
          marketingTalkTakeBackQuestion(t))));
      if (back === null || lacking(back)) return back;
      const m = marketingTalkTakeBack(t, who, back, now);
      return m.ok
        ? { ok: true, talk: marketingTalkPointed(m.talk, who, back) } : m;
    }
    if ((t.state === "open" && t.ruler === undefined)
      || (who === t.ruler
        && (!marketingTalkRuled(t) || marketingTalkNoDue(t)))) {
      return await decided(t, who, seats, now);
    }
    const c = await pointedReply(t, who, "reply", () => seats.confirm(t, who));
    if (lacking(c)) return c;
    if (c === null || !marketingSpoken(c.words)) return null;
    // after a ruling a "no" is kept, and the manager owes a new ruling
    const m = (c.settled ? marketingTalkConfirm : t.ruler === undefined
      ? marketingTalkAgain : marketingTalkRefused)(t, who,
      marketingSaid(c.words, who), now);
    return !m.ok ? m
      : { ok: true, talk: marketingTalkPointed(m.talk, who, c) };
  } catch (x) {
    console.error(`talk ${t.id}: ${who} was not moved: ${String(x)}`);
    // a held call is no try; a refused key is ours, told at once
    if ((x as { held?: unknown } | null)?.held) return "held";
    if ((x as { account?: unknown } | null)?.account) return "key";
    return x instanceof MarketingTeamActFailed ? "undone" : "failed";
  }
}

/** The seat to ask now: a waited-for side that has not said no, neither
 * silent nor just asked; the manager again only once each side has had
 * its say. */
function next(t: MarketingTalk, asked: Set<string>) {
  const noes: string[] = marketingTalkNoes(t);
  const spent = (w: typeof t.asker) => marketingTalkSilent(t, w)
    || (w === t.ruler && marketingTalkUnclear(t, w));
  // on a ruling in force each side has its say before the manager's
  // answer to a no is asked
  const due = marketingTalkRuled(t) && !marketingTalkTakeBackOwed(t)
    ? marketingTalkSides(t) : marketingTalkWaits(t);
  const sides = due.filter((w) => !noes.includes(w) && !spent(w));
  if (sides.length) return sides.find((w) => !asked.has(w));
  const by = marketingTalkNoDue(t) ? t.ruler : undefined;
  return by !== undefined && !asked.has(by) && !spent(by) ? by : undefined;
}

/** A ruling that the decision does not stand was carried out when it was
 * given: the fact filed beside it says so. With none it stays due. */
function actedOn(t: MarketingTalk, now: string): MarketingTalk {
  if (!marketingTalkDue(t)) return t;
  const at = t.turns.map((x) => x.kind).lastIndexOf("ruling");
  if (t.turns[at + 1]?.kind !== "event") return t;
  const m = marketingTalkActed(t,
    { event: "the ruling was carried out when it was given" }, now);
  return m.ok ? m.talk : t;
}

/** Held: nobody left to ask, or an act the ruling asks is not done. */
const held = (t: MarketingTalk) => marketingTalkDue(t)
  || marketingTalkWaits(t).some((w) => marketingTalkSilent(t, w))
  || (t.ruler !== undefined && marketingTalkUnclear(t, t.ruler))
  || (marketingTalkNoes(t).length > 0 && !marketingTalkNoDue(t));

/** What the row says of a seat whose calls threw. */
const failure = (t: MarketingTalk) => {
  const x = t.turns.filter((y) =>
    y.text?.endsWith(MARKETING_TALK_FAILED)).at(-1);
  return x ? `. ${x.text}` : "";
};

const keySubject = (t: MarketingTalk) => `key talk ${t.id}`;

/** The team's one row for a refused key, closed by the answer. */
async function keyRefused(store: MarketingStore, client: string,
  t: MarketingTalk, seat: string, now: string) {
  const subject = keySubject(t);
  if (!await marketingHeldAlarm(store, client, { talk: t, subject },
    subject, `our key or credit was refused asking ${seat} on talk `
    + `${t.id}. It is asked again by itself.`, now, undefined,
    "operations-manager")) {
    throw new Error(`talk ${t.id}: the team was not told of the key`);
  }
}

/** The open talks of the team queue for a client, moved as far as the
 * seats will go; each move is stored before the next is asked. */
export async function marketingTeamTalkRun(store: MarketingStore,
  client: string, seats: MarketingTeamSeats, now: string):
  Promise<MarketingTalk[]> {
  const l = await store.list(client, "consult", (c) =>
    c.channel === "team-queue"
      && (c.state !== "confirmed" || marketingTalkDue(c)));
  if (!l.ok) throw new Error(`the talks could not be read: ${l.message}`);
  const out: MarketingTalk[] = [];
  for (const got of l.records) {
    let t: MarketingTalk = got.record;
    let version = got.version;
    const keep = async (to: MarketingTalk) => {
      const w = await store.replace(client, "consult", to, version);
      if (w.ok) [t, version] = [to, w.version];
      return w.ok;
    };
    const woke = await marketingTalkWoken(store, client, t, now);
    if (woke !== t && !await keep(woke)) continue;
    const asked = new Set<string>();
    for (let seat = next(t, asked); seat; seat = next(t, asked)) {
      // one asking a call, on file before the seat is asked
      asked.add(seat);
      if (marketingTalkNotYet(t, seat, now)) continue;
      if (!await keep(marketingTalkCalled(t, seat,
        seat === t.ruler ? "ruling" : "yes", now))) break;
      const rang = seat;
      const failed = () => keep(marketingTalkCallEnded(t, rang, "failed"));
      const m = await moveOf(t, seat, seats, now);
      if (m === "undone" || m === "held" || m === "key" || m === "failed") {
        if (m === "key") await keyRefused(store, client, t, seat, now);
        // a call that threw brought no words, as a silent one: counted,
        // so the team is told; the call itself stays "failed" (rule (d))
        if (!await (m === "failed" ? keep(marketingTalkCallEnded(
          marketingTalkUnheard(t, seat, now, true), rang, "failed")) : failed())
          || m === "undone") break;
        continue;
      }
      if (m === null || vague(m) || lacking(m) || !m.ok) {
        if (m && !vague(m) && !lacking(m)) {
          console.error(`talk ${t.id}: ${seat}'s move was refused: ${m.why}`);
        }
        const noted = vague(m) ? marketingTalkVague(t, seat, now, m.vague)
          : m && lacking(m)
            ? marketingTalkSentBack(t, seat, m.lacks, now, m.reply)
          : marketingTalkUnheard(t, seat, now);
        if (!await keep(marketingTalkCallEnded(noted, seat, "silent"))) break;
        continue;
      }
      if (!await keep(actedOn(m.talk, now))) break;
      if (!await marketingHeldOver(store, client, keySubject(t),
        "the seat answered", now)) {
        console.error(`talk ${t.id}: the key row was not closed`);
      }
      // answered: the seat may be asked again where something new is said
      asked.delete(seat);
      // a new ruling is a new question for each side
      if (m.talk.turns.at(-1)?.kind === "ruling"
        || m.talk.turns.at(-2)?.kind === "ruling") asked.clear();
      // a wake is one asking: the rest goes on at the next pass
      if (woke !== got.record) break;
    }
    if (held(t) && !await marketingTalkHeldAlarm(store, client, t,
      `talk ${t.id} on a team matter is held: ${t.question}`
      + `${failure(t)}`, now,
      undefined, "talk-open")) {
      throw new Error(`talk ${t.id}: the account manager was not told`);
    }
    out.push(t);
  }
  return out;
}
