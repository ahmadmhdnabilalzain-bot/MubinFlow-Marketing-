// The talk of the search order (org/talk-channels.json,
// search-change-set): the senior seat returns the change set, the maker
// answers the notes and takes out what it agrees to, and the senior's
// next verdict on that set is its confirmation. No count of returns
// decides anything: the engine's three rounds and ruling do.
import { marketingRuling } from "@payroll/contract/ruling";
import { marketingTalkActed, marketingTalkDue, marketingTalkOpen,
  type MarketingTalk } from "@payroll/engine/marketing";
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
  const a = await p.approve(o.set as ChangeSet, seat, said);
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

/** The ruling said the set does not stand: the maker acts on it before
 * anything is approved. */
async function actOn(o: SearchOrder, p: SearchPorts, t: MarketingTalk,
  at: string): Promise<void> {
  const i = o.talks!.findIndex((x) => x.id === t.id);
  const file = async (next: MarketingTalk) => { o.talks![i] = next; };
  const a = await askedOf(t, MAKER, () => took(o, () => door(p.answer,
    "act on a ruling").call(p, o.set as ChangeSet, t.answer!)),
  (x) => x.words, () => at, file).catch((e: Error) => {
    throw new Error(`talk ${t.id} is held: the ruling is not acted on: ${
      e.message}`);
  });
  const moved = marketingTalkActed(a.talk, { words: a.got.words }, at);
  if (!moved.ok) throw new Error(moved.why);
  await file(moved.talk);
}

/** What the seat itself said of the set; a coded gate says nothing. */
const said = (a: Approval) => a.coded ? "" : a.notes.join(" ");

/** The senior seat's approval: at once, or at the end of its talk with
 * the maker. It returns only when the set is approved. */
export async function seniorApproval(o: SearchOrder, p: SearchPorts,
  at: string, r: Rules): Promise<void> {
  let notes: string[] = [];
  if (!unconfirmed(o.talks)) {
    // a return that says nothing is asked for again
    const a = await ownWords(() => verdictOfSeat(o, p, r.seat),
      (v) => v.verdict === "approved" ? v.verdict : v.notes.join(" "),
      r.seat);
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
    again: async (open) => (await took(o, () => door(p.answer,
      "answer the notes").call(p, set(), open))).words,
    seen: () => p.seen(o, JSON.stringify(set())),
    rule: marketingRuling(async (t, seen) => {
      const got = await took(o, () => door(p.rule, "rule")
        .call(p, set(), t, seen!));
      return { stands: got.stands, words: got.words };
    }),
    have: (who, t) => door(p.have, "confirm a ruling").call(p, who, t),
  }, () => at);
  if (marketingTalkDue(talk)) await actOn(o, p, talk, at);
  (o.set as ChangeSet).approval = { seat: talk.ruler ?? r.seat,
    verdict: "approved", at, notes: talk.ruler
      ? [talk.answer!] : last?.notes ?? [talk.turns!.at(-1)!.text] };
}
