// The talk of the search order (org/talk-channels.json,
// search-change-set): the senior seat returns the change set, the maker
// answers the notes and takes out what it agrees to, and the senior's
// next verdict on that set is its confirmation. No count of returns
// decides anything: the engine's three rounds and ruling do.
import { marketingRuling } from "@payroll/contract/ruling";
import { marketingMarkOf, marketingTalkActed, marketingTalkActStuck,
  marketingTalkDue,
  marketingTalkOnRuling, marketingTalkOpen,
  type MarketingTalk } from "@payroll/engine/marketing";
import { firstAsk } from "./first-ask";
import { ownWords } from "./own-words";
import type { Reply, Rules, SearchOrder, SearchPorts } from "./search-order";
import type { Approval, ChangeSet } from "./search-set";
import { askedOf, runTalk, unconfirmed } from "./talk-run";

const MAKER = "seo-specialist";

const start = (o: SearchOrder, r: Rules, question: string) => ({
  id: `${o.id}/change-set`, client: o.client,
  channel: "search-change-set" as const, opener: r.seat, to: MAKER,
  question });

/** A record returned before talks were kept holds no confirmation,
 * whatever its age: its talk is opened and the order held until the
 * senior seat gives its verdict on the set. */
export function holdOldReturn(o: SearchOrder, r: Rules, at: string): void {
  const old = o as SearchOrder & { returns?: number };
  if (!old.returns || o.talks || o.done.includes("handover")) return;
  o.talks = [marketingTalkOpen({ ...start(o, r, "The change set was "
    + "returned before talks were kept."), id: `${o.id}/change-set/1`,
    event: "answerer" }, at)];
  o.done = o.done.filter((x) => x !== "approval");
}

/** The set without the changes and pages named; an unknown id is
 * refused, so no answer claims a change that is not there. */
export function without(set: ChangeSet, drop: string[]): ChangeSet {
  const have = [...set.items, ...set.pages ?? []].map((x) => x.id);
  const lost = drop.filter((d) => !have.includes(d));
  if (lost.length > 0) throw new Error(`no change ${lost.join(", ")}`);
  const kept = <T extends { id: string }>(all: T[]) =>
    all.filter((x) => !drop.includes(x.id));
  return { ...set, items: kept(set.items),
    ...(set.pages ? { pages: kept(set.pages) } : {}) };
}

function door<T>(port: T | undefined, what: string): T {
  if (!port) throw new Error(`no seat can ${what}`);
  return port;
}

async function verdictOfSeat(o: SearchOrder, p: SearchPorts, seat: string,
  said?: MarketingTalk): Promise<Approval> {
  const a = await p.approve(o.set as ChangeSet, seat, said,
    o.client);
  if (a.seat !== seat) throw new Error(`approved by ${a.seat}, not ${seat}`);
  if (a.seat === MAKER) throw new Error("no self-approval");
  return a;
}

/** Changes the set as a seat's answer says, where it says anything. */
async function took<T extends Reply>(o: SearchOrder,
  reply: () => Promise<T>): Promise<T> {
  const got = await reply();
  if (got.words.trim()) o.set = without(o.set as ChangeSet, got.drop);
  return got;
}

/** What the seat itself said of the set; a coded gate says nothing. */
const said = (a: Approval) => a.coded ? "" : a.notes.join(" ");

const ASKED = "The set as ruled on: ";

const markOf = (set: ChangeSet) => marketingMarkOf(set, ["approval"]);

/** The ruling said the set does not stand: the maker changes it, and the
 * senior who asked reads the changed set and says yes in its own words.
 * Anything less holds the talk for a person, and no seat is called on it
 * again until it is released. It gives the senior's approval. */
async function actOn(o: SearchOrder, p: SearchPorts, t: MarketingTalk,
  at: string, seat: string): Promise<Approval> {
  const i = o.talks!.findIndex((x) => x.id === t.id);
  let now = t;
  const file = async (next: MarketingTalk) => { o.talks![i] = now = next; };
  const why = (words: string) => new Error(
    `talk ${t.id} is held: ${words}`);
  if (marketingTalkActStuck(t)) throw why("the ruled change is not agreed");
  const stop = async (by: string, words: string) => {
    await file(marketingTalkOnRuling(now, by, words, at, true));
    return why(words);
  };
  let was = t.turns.find((x) => x.text.startsWith(ASKED))?.text
    .slice(ASKED.length);
  if (was === undefined) {
    was = markOf(o.set as ChangeSet);
    await file(marketingTalkOnRuling(now, MAKER, ASKED + was, at));
  }
  let did: string | undefined;
  if (markOf(o.set as ChangeSet) === was) {
    const a = await askedOf(now, MAKER, () => took(o, () => door(p.answer,
      "act on a ruling").call(p, o.set as ChangeSet, t.answer!)),
    (x) => x.words, () => at, file).catch((e: Error) => {
      throw why(`the ruling is not acted on: ${e.message}`);
    });
    await file(a.talk);
    did = a.got.words;
  }
  if (markOf(o.set as ChangeSet) === was) {
    throw await stop(MAKER, "Nothing in the set changed as ruled.");
  }
  const yes = await verdictOfSeat(o, p, seat, now);
  if (yes.verdict !== "approved" || !said(yes).trim()) {
    throw await stop(seat, said(yes).trim()
      || `${seat} gave no yes of its own to the changed set.`);
  }
  const moved = marketingTalkActed(now, did ? { words: did }
    : { event: "The set was changed as ruled." }, at);
  if (!moved.ok) throw new Error(moved.why);
  await file(moved.talk);
  return yes;
}

/** The senior seat's first verdict on a set; a return that says nothing
 * is no verdict. With no store to tell through, it is asked here only. */
async function firstVerdict(o: SearchOrder, p: SearchPorts, at: string,
  r: Rules): Promise<Approval> {
  const call = () => verdictOfSeat(o, p, r.seat);
  const words = (v: Approval) =>
    v.verdict === "approved" ? v.verdict : v.notes.join(" ");
  if (!p.talkStore) return ownWords(call, words, r.seat);
  return firstAsk({ store: p.talkStore, client: o.client, order: o.id,
    id: `${o.id}/change-set/first`, channel: "search-change-set",
    reader: r.seat, writer: MAKER, shelf: "search",
    what: "The change set", now: () => at, kept: o.asking,
    keep: async (t) => { o.asking = t; } }, call,
  (v) => words(v).trim() !== "");
}

/** The senior seat's approval: at once, or at the end of its talk with
 * the maker. It returns only when the set is approved. */
export async function seniorApproval(o: SearchOrder, p: SearchPorts,
  at: string, r: Rules): Promise<void> {
  let notes: string[] = [];
  if (!unconfirmed(o.talks)) {
    const a = await firstVerdict(o, p, at, r);
    (o.set as ChangeSet).approval = { ...a, at };
    if (a.verdict === "approved") return;
    notes = a.notes;
  }
  let last: Approval | undefined;
  const set = () => o.set as ChangeSet;
  const talk = await runTalk(o.talks ??= [], start(o, r, notes.join(" ")), {
    read: async (t) => {
      last = await verdictOfSeat(o, p, r.seat, t);
      return { settled: last.verdict === "approved", words: said(last) };
    },
<<<<<<< HEAD
    again: async (open) => (await took(o, () => door(p.answer,
      "answer the notes").call(p, set(), open))).words,
    seen: () => p.seen(o, JSON.stringify(set())),
    rule: marketingRuling(async (t, seen) => {
      const got = await took(o, () => door(p.rule, "rule")
        .call(p, set(), t, seen!));
      return { stands: got.stands, words: got.words };
    }),
||||||| merged common ancestors
    again: (open) => took(o, MAKER, () => door(p.answer, "answer the notes")
      .call(p, set(), open)),
    rule: (t) => took(o, t.ruler!, () => door(p.rule, "rule")
      .call(p, set(), t)),
=======
    again: (open) => took(o, MAKER, () => door(p.answer, "answer the notes")
      .call(p, set(), open, o.client)),
    rule: (t) => took(o, t.ruler!, () => door(p.rule, "rule")
      .call(p, set(), t, o.client)),
>>>>>>> origin/claude/w-fourth-join
    have: (who, t) => door(p.have, "confirm a ruling").call(p, who, t),
    ...(p.takeBack ? { takeBack: (t: MarketingTalk, q: string) =>
      p.takeBack!(set(), t, q) } : {}),
  }, () => at);
  // a set ruled against is approved by the senior alone, on reading it
  const read = marketingTalkDue(talk)
    ? await actOn(o, p, talk, at, r.seat) : undefined;
  (o.set as ChangeSet).approval = read ? { ...read, at }
    : { seat: talk.ruler ?? r.seat, verdict: "approved", at,
      notes: talk.ruler ? [talk.answer!]
        : last?.notes ?? [talk.turns!.at(-1)!.text] };
}
