// The talk of the search order (org/talk-channels.json,
// search-change-set): the senior seat returns the change set, the maker
// answers the notes and takes out what it agrees to, and the senior's
// next verdict on that set is its confirmation. No count of returns
// decides anything: the engine's three rounds and ruling do.
import { marketingTalkOpen, type MarketingTalk }
  from "@payroll/engine/marketing";
import { ownWords } from "./own-words";
import type { Reply, Rules, SearchOrder, SearchPorts } from "./search-order";
import type { Approval, ChangeSet } from "./search-set";
import { runTalk, unconfirmed } from "./talk-run";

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

/** Changes the set as a seat's answer says and gives its words. */
async function took(o: SearchOrder, who: string,
  reply: () => Promise<Reply>) {
  const { words, drop } = await ownWords(reply, (x) => x.words, who);
  o.set = without(o.set as ChangeSet, drop);
  return words;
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
      last = await ownWords(() => verdictOfSeat(o, p, r.seat, t), said,
        r.seat);
      return { settled: last.verdict === "approved", words: said(last) };
    },
    again: (open) => took(o, MAKER, () => door(p.answer, "answer the notes")
      .call(p, set(), open)),
    rule: async (t) => {
      let stands: boolean | undefined;
      const words = await took(o, t.ruler!, async () => {
        const reply = await door(p.rule, "rule").call(p, set(), t);
        stands = reply.stands;
        return reply;
      });
      return { words, stands };
    },
    act: (ruling) => took(o, MAKER, () => door(p.answer,
      "act on the ruling").call(p, set(), ruling)),
    have: (who, t) => door(p.have, "confirm a ruling").call(p, who, t),
  }, () => at);
  (o.set as ChangeSet).approval = { seat: talk.ruler ?? r.seat,
    verdict: "approved", at, notes: talk.ruler
      ? [talk.answer!] : last?.notes ?? [talk.turns!.at(-1)!.text] };
}
