// The team queue's talks (the one rule, engine talks.ts): the seat whose
// matter it is opened it, the senior seat that decided answered it, and
// only the raiser's own words confirm it. Kept with the client's other
// talks, so delivery is held while one is open. A seat that gives nothing
// is asked again at every later turn, with no end; after the last round
// the team is told, and where it is the answering seat the manager above
// it may rule. No talk closes without each side's own confirmation.
import {
  marketingSaid,
  marketingTalkAgain, marketingTalkAnswer, marketingTalkConfirm,
  marketingTalkEvent, marketingTalkOpen, marketingTalkRule, marketingTalkRuled,
  marketingTalkWaits,
  type MarketingTalk, type MarketingTalkMove,
} from "@payroll/engine/marketing";
import {
  MARKETING_TALK_ROUNDS, marketingSeatsAbove,
} from "@payroll/contract";
import { marketingOk, type MarketingStore } from "../ports";
import { marketingKeyedId } from "./common";

/** What the seats say, in their own words; null when a seat gave nothing
 * to act on. `fact` is what was done: filed as an event, never as a
 * seat's words. */
export type MarketingTeamSeats = {
  /** The senior seat answers again, or the ruler rules. */
  decide(t: MarketingTalk, seat: string):
    Promise<{ words: string; fact?: string } | null>;
  confirm(t: MarketingTalk, seat: string):
    Promise<{ settled: boolean; words: string } | null>;
  /** Tells the team which talk waits, and for whom. Called every turn
   * from the last round on: it tells once. */
  stuck(t: MarketingTalk, waits: MarketingTalk["asker"][]): Promise<void>;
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
  fact: string; now: string }):
  Promise<boolean> {
  const id = marketingTeamTalkId(i.client, i.key, i.filed);
  const t = marketingTalkEvent(marketingTalkOpen({ id, client: i.client,
    channel: "team-queue", opener: i.raiser, to: i.decider,
    event: "answerer", question: marketingSaid(i.matter, i.decider),
    ...i.words === undefined ? {} : { answered: marketingSaid(i.words,
      i.decider) } }, i.now),
  i.decider, marketingSaid(i.fact, i.decider), i.now);
  const r = await store.transaction(i.client, async (tx) => {
    const had = await tx.get(i.client, "consult", id);
    if (had.ok) return marketingOk({});
    const w = await tx.create(i.client, "consult", t);
    return w.ok ? marketingOk({}) : w;
  });
  return r.ok;
}

/** A decision as the answer or the ruling, what was done beside it. */
async function decided(t: MarketingTalk, who: MarketingTalk["asker"],
  seats: MarketingTeamSeats, now: string):
  Promise<MarketingTalkMove | null> {
  const said = await seats.decide(t, who);
  if (said === null) return null;
  const move = t.state === "open" && t.ruler === undefined
    ? marketingTalkAnswer : marketingTalkRule;
  const m = move(t, who, marketingSaid(said.words, who), now);
  return !m.ok || said.fact === undefined ? m : { ok: true,
    talk: marketingTalkEvent(m.talk, who, marketingSaid(said.fact, who), now) };
}

/** The next move of `t` by `who`; null when the seat gave nothing or
 * could not be asked, "undone" when its decision failed to be done. */
async function moveOf(t: MarketingTalk, who: MarketingTalk["asker"],
  seats: MarketingTeamSeats, now: string):
  Promise<MarketingTalkMove | "undone" | null> {
  try {
    if ((t.state === "open" && t.ruler === undefined)
      || (who === t.ruler && !marketingTalkRuled(t))) {
      return await decided(t, who, seats, now);
    }
    const c = await seats.confirm(t, who);
    if (c === null) return null;
    if (c.settled) return marketingTalkConfirm(t, who, marketingSaid(c.words,
      who), now);
    // after a ruling the matter is not reopened, and a "no" is not a
    // "yes": nothing is filed and the seat is asked again
    return t.ruler !== undefined ? null
      : marketingTalkAgain(t, who, marketingSaid(c.words, who), now);
  } catch (x) {
    console.error(`talk ${t.id}: ${who} was not moved: ${String(x)}`);
    return x instanceof MarketingTeamActFailed ? "undone" : null;
  }
}

/** A turn on which nothing came: counted. From the last round on, a
 * silent answering seat is ruled for by the manager above it, who sets
 * the matter but confirms for nobody. */
function missed(t: MarketingTalk): MarketingTalk {
  const n = (t.missed ?? 0) + 1;
  const next: MarketingTalk = { ...t, missed: n };
  if (n < MARKETING_TALK_ROUNDS || t.state !== "open"
    || t.ruler !== undefined) return next;
  const above = marketingSeatsAbove(t.to)[0] as typeof t.to | undefined;
  return above === undefined ? next : { ...next, ruler: above };
}

/** One move of `t` by the first waiting seat that gives one; "none" when
 * every one asked gave nothing. */
async function step(t: MarketingTalk, seats: MarketingTeamSeats,
  now: string): Promise<MarketingTalkMove | "undone" | "none"> {
  for (const who of marketingTalkWaits(t)) {
    const m = await moveOf(t, who, seats, now);
    if (m !== null) return m;
  }
  return "none";
}

/** The open talks of the team queue for a client, moved as far as the
 * seats will go; each move is stored before the next is asked. */
export async function marketingTeamTalkRun(store: MarketingStore,
  client: string, seats: MarketingTeamSeats, now: string):
  Promise<MarketingTalk[]> {
  const l = await store.list(client, "consult", (c) =>
    c.channel === "team-queue" && c.state !== "confirmed");
  if (!l.ok) throw new Error(`the talks could not be read: ${l.message}`);
  const out: MarketingTalk[] = [];
  for (const got of l.records) {
    let t: MarketingTalk = got.record;
    let version = got.version;
    const keep = async (next: MarketingTalk) => {
      const w = await store.replace(client, "consult", next, version);
      if (w.ok) [t, version] = [next, w.version];
      return w.ok;
    };
    while (marketingTalkWaits(t).length > 0) {
      const m = await step(t, seats, now);
      if (m === "undone") break;
      if (m === "none") {
        const had = t.ruler;
        // gone up: the manager above is asked in this same turn
        if (await keep(missed(t)) && t.ruler !== had) continue;
        break;
      }
      if (!m.ok) throw new Error(`talk ${t.id}: ${m.why}`);
      const { missed: _, ...moved } = m.talk;
      if (!await keep(moved)) break;
    }
    if ((t.missed ?? 0) >= MARKETING_TALK_ROUNDS) {
      await seats.stuck(t, marketingTalkWaits(t));
    }
    out.push(t);
  }
  return out;
}
