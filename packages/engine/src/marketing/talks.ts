// The one rule of every talk between two agents: open -> answered ->
// confirmed, or back to open. Only the opener confirms, and only after
// an answer. Three answers not confirmed send the talk to the lowest
// manager above both, whose ruling both sides confirm and cannot
// refuse. Silence, time or a finished task is never a confirmation. A
// cancelled task hands the matter back to the opener, to be confirmed or
// opened again from the start.
import { marketingTalkTookBack } from "./talk-take-back";
import {
  MARKETING_TALK_ASKS, MARKETING_TALK_ROUNDS,
  MARKETING_TALK_RULING_ASKS, marketingSeatsAbove, type MarketingConsult,
  type MarketingTalkChannel, type MarketingTalkTurn,
  marketingSpoken, marketingSameWords,
} from "@payroll/contract";

import {
  MARKETING_TALK_ASKS_HEAD, MARKETING_TALK_RETRY as RETRY,
} from "./talk-asked";
import { marketingTalkAnswersWork, marketingTalkReader }
  from "./talk-calls";
export type MarketingTalk = MarketingConsult;
export type MarketingTalkMove =
  { ok: true; talk: MarketingTalk } | { ok: false; why: string };

const TOP = "managing-director";
type Agent = MarketingTalk["asker"];

const no = (why: string): MarketingTalkMove => ({ ok: false, why });
const yes = (talk: MarketingTalk): MarketingTalkMove => ({ ok: true, talk });
const add = (t: MarketingTalk, by: Agent, kind: MarketingTalkTurn["kind"],
  text: string, at: string): MarketingTalk => {
  const next = { ...t, turns: [...t.turns, { by, kind, text, at }] };
  // what a seat says closes the record of the call that asked it
  return kind === "event" ? next : endOpen(next, by, "answered");
};

/** The lowest manager above both; the managing director where one of
 * the two is at the top. Never a person: every seat is an agent. */
export function marketingTalkRuler(a: string, b: string): Agent {
  const up = marketingSeatsAbove(b);
  const both = marketingSeatsAbove(a).find((s) => up.includes(s));
  return (both ?? TOP) as Agent;
}

export type MarketingTalkStart = {
  id: string; client: string; channel: MarketingTalkChannel;
  opener: string; to: string; question: string;
  askerTask?: string; consultTask?: string; n?: number;
  jobNumber?: string | undefined;
  /** A talk that starts with its answer (a version handed over, a
   * decision made): the answer, in words. */
  answered?: string;
  /** `question` is what the code states happened, filed as an event and
   * nobody's speech; it says whose move is next. */
  event?: "answerer" | "opener";
};

const t0 = (id: string) => id as Agent;

/** A new talk; its first turn is the opener's words, or an event. */
export function marketingTalkOpen(i: MarketingTalkStart, at: string):
  MarketingTalk {
  const t: MarketingTalk = { id: i.id, client: i.client as never,
    channel: i.channel, asker: i.opener as Agent, to: i.to as Agent,
    askerTask: i.askerTask ?? i.id, consultTask: i.consultTask ?? i.id,
    n: i.n ?? 1, question: i.question,
    ...(i.jobNumber === undefined ? {} : { jobNumber: i.jobNumber }),
    state: "open", askedAt: at,
    turns: [{ by: i.event ? t0(i.to) : t0(i.opener),
      kind: i.event ? "event" : "ask", text: i.question, at }] };
  if (i.answered !== undefined) {
    return { ...add(t, t.to, "answer", i.answered, at), state: "answered",
      answer: i.answered, answeredAt: at };
  }
  // the record of an answered talk holds what stands to be confirmed
  return i.event !== "opener" ? t
    : { ...t, state: "answered", answer: i.question, answeredAt: at };
}

/** The turns that count now: from the last cancellation, if any. */
function since(t: MarketingTalk): MarketingTalkTurn[] {
  return t.turns.slice(t.cancelled?.after ?? 0);
}

export const marketingTalkRuled = (t: MarketingTalk) =>
  since(t).some((x) => x.kind === "ruling");

/** The turns that answer the ruling in force: those after the last. */
function replies(t: MarketingTalk): MarketingTalkTurn[] {
  const now = since(t);
  return now.slice(now.map((x) => x.kind).lastIndexOf("ruling") + 1);
}

/** Who has said this of the ruling in force. */
const said = (t: MarketingTalk, kind: MarketingTalkTurn["kind"]) =>
  replies(t).filter((x) => x.kind === kind).map((x) => x.by);

/** A turn by which a person released the talk. */
const freed = (x: MarketingTalkTurn) =>
  (x as { released?: boolean }).released === true;

/** The sides that said no to the ruling in force: none of them is asked
 * again until there is a new one, the clock wakes it, or a person releases
 * the talk. */
export const marketingTalkNoes = (t: MarketingTalk) =>
  open(t).map((x) => x.by);

/** Those noes, as turns. */
function open(t: MarketingTalk) {
  const now = replies(t);
  return marketingTalkRuled(t)
    ? now.slice(now.map(freed).lastIndexOf(true) + 1)
      .filter((x, i, all) => x.kind === "again"
        && !all.slice(i + 1).some((y) => freesNo(t, x, y))) : [];
}

/** The very same question is freed by a wake of its side or a person's try
 * again; a new one stays the manager's to answer. */
const freesNo = (t: MarketingTalk, x: MarketingTalkTurn,
  y: MarketingTalkTurn) => ((y.reasked === true && y.by === x.by)
  || (y.kind === "event" && y.text === RETRY)) && answeredOnce(t, x);

/** The rulings given since a person last released or retried the talk. */
export const marketingTalkRulings = (t: MarketingTalk) => {
  const now = since(t);
  const retried = now.map((x) => freed(x)
    || (x.kind === "event" && x.text === RETRY)).lastIndexOf(true);
  return now.slice(retried + 1).filter((x) => x.kind === "ruling").length;
};

/** True where the next no is no longer answered at once. */
export const marketingTalkSlow = (t: MarketingTalk) =>
  marketingTalkRulings(t) >= MARKETING_TALK_ROUNDS;

/** True where `y` is a wake of `side`: of the seat itself, or of the
 * manager for that side's question. */
export const marketingTalkWokeFor = (y: MarketingTalkTurn, side: string) =>
  y.reasked === true && (y.by === side || y.text!.endsWith(` for ${side}`));

/** A new question the manager is to answer now: at once up to
 * MARKETING_TALK_ROUNDS rulings, then at that side's next time. No count
 * ends it (LEDGER 5dg), and the other side's asking never delays it. */
export const marketingTalkNoDue = (t: MarketingTalk) => {
  const now = since(t);
  return open(t).some((x) => !answeredOnce(t, x) && (!marketingTalkSlow(t)
    || now.slice(now.indexOf(x) + 1)
      .some((y) => marketingTalkWokeFor(y, x.by))));
};

/** Every open question waits for the clock. */
export const marketingTalkPaced = (t: MarketingTalk) =>
  marketingTalkNoes(t).length > 0 && !marketingTalkNoDue(t);

/** True where `side` has open questions and every one of them is already
 * answered: one new question among them is the manager's to answer. */
export const marketingTalkRepeats = (t: MarketingTalk, side: string) => {
  const mine = open(t).filter((x) => x.by === side);
  return mine.length > 0 && mine.every((x) => answeredOnce(t, x));
};

/** The place of the first open question not yet answered; -1 where none. */
export const marketingTalkFirstNew = (t: MarketingTalk) => {
  const x = open(t).find((y) => !answeredOnce(t, y));
  return x ? t.turns.lastIndexOf(x) : -1;
};

/** True where `side` last asked what it had asked before: the very same
 * words again are not new matter, woken since or not. */
export const marketingTalkSameAgain = (t: MarketingTalk, side: string) => {
  // across rulings: a new ruling answers it, the words stay the same; on a
  // ruled talk what was said before the first one was no question on one
  const now = since(t);
  const ruled = now.findIndex((x) => x.kind === "ruling");
  const said = now.slice(Math.max(0, ruled)).filter((x) => x.by === side
    && (x.kind === "again" || x.kind === "confirm"));
  const last = said.at(-1);
  return last?.kind === "again" && said.slice(0, -1).some((x) =>
    x.kind === "again" && marketingSameWords(x.text!, last.text!));
};

/** True where each open no is the very same question the manager already
 * answered: the manager owes nothing, and the side is asked by the clock. */
export const marketingTalkAskedAgain = (t: MarketingTalk) => {
  const noes = open(t);
  return noes.length > 0 && noes.every((x) => answeredOnce(t, x));
};

/** Whether `x`'s words were said of a ruling before the one that followed
 * them, however they are marked. A person's release is new matter: the
 * same words after it are answered once more. */
function answeredOnce(t: MarketingTalk, x: MarketingTalkTurn) {
  const now = since(t);
  const kinds = now.map((y) => y.kind);
  // what was said before the first ruling was no question on one
  const first = kinds.indexOf("ruling");
  const from = Math.max(first, now.map(freed).lastIndexOf(true));
  const last = kinds.lastIndexOf("ruling");
  return first >= 0 && now.slice(from, last).some((y) => y.kind === "again"
    && y.by === x.by && marketingSameWords(y.text!, x.text!));
}

/** Who last asked about the ruling in force, woken since or not. */
export const marketingTalkStillAsks = (t: MarketingTalk) =>
  replies(t).filter((x) => x.kind === "again").at(-1)?.by;

/** Work handed in: what a yes was given on is no longer what is ruled. */
const newWork = (x: MarketingTalkTurn) => x.kind === "event"
  && (x.text.startsWith(FILED) || x.text === "The work was made again.");

/** A side's yes is kept only for the ruling's very words on the very
 * work it was given on, and only until it asks about the ruling: any other
 * new ruling asks both sides again. */
function keptYes(t: MarketingTalk, side: string): boolean {
  const now = since(t);
  const all = now.slice(now.map(freed).lastIndexOf(true) + 1);
  const at = all.map((x) => x.by === side
    && (x.kind === "confirm" || x.kind === "again")).lastIndexOf(true);
  if (all[at]?.kind !== "confirm") return false;
  const after = all.slice(at + 1);
  if (after.some((x) => newWork(x) || (x.kind === "event"
    && (x.text === TAKE_BACK_ASKED || (x.by === side
      && x.text.startsWith(MARKETING_TALK_ASKS_HEAD)))))) return false;
  const ruled = (x: MarketingTalkTurn) => x.kind === "ruling";
  const inForce = all.filter(ruled).at(-1)?.text;
  const saidTo = all.slice(0, at).filter(ruled).at(-1)?.text;
  return !!inForce && !!saidTo && marketingSameWords(inForce, saidTo);
}

/** The sides still to give their word on the ruling in force. */
export function marketingTalkSides(t: MarketingTalk): Agent[] {
  const have = [...said(t, "confirm"),
    ...[t.asker, t.to].filter((a) => keptYes(t, a))];
  // one who opened the talk and decided it confirms nothing of their own
  return [...new Set([t.asker, t.to])].filter((a) => !have.includes(a)
    && !(a === t.asker && a === t.ruler));
}

/** The agents whose move the talk waits for; [] when it has ended. A no
 * the manager owes an answer is the manager's move: a side's word on the
 * old ruling is taken, but nobody is waited on for it. */
export function marketingTalkWaits(t: MarketingTalk): Agent[] {
  if (t.state === "confirmed") return [];
  // nobody confirms past a take-back that is not answered
  if (marketingTalkTakeBackOwed(t)) return [t.ruler!];
  if (t.ruler !== undefined) {
    if (!marketingTalkRuled(t) || marketingTalkNoDue(t)) return [t.ruler];
    return marketingTalkSides(t);
  }
  return t.state === "open" ? [t.to] : [t.asker];
}

/** Whether `by` may give its word, a yes or a no, on the talk as it is. */
const mayReply = (t: MarketingTalk, by: Agent) =>
  (marketingTalkRuled(t) && !marketingTalkTakeBackOwed(t)
    && t.state !== "confirmed"
    ? marketingTalkSides(t) : marketingTalkWaits(t)).includes(by);

export function marketingTalkAnswer(t: MarketingTalk, by: string,
  text: string, at: string): MarketingTalkMove {
  if (t.state !== "open" || t.ruler !== undefined) {
    return no("this talk does not wait for an answer");
  }
  if (by !== t.to) return no(`only ${t.to} answers this talk`);
  return yes({ ...add(t, t.to, "answer", text, at), state: "answered",
    answer: text, answeredAt: at });
}

/** A machine fact on the talk, filed under the agent it is about. */
export function marketingTalkEvent(t: MarketingTalk, about: string,
  fact: string, at: string): MarketingTalk {
  return t.state === "confirmed" ? t
    : add(t, about as Agent, "event", fact, at);
}

/** The answerer handed a new version of its work over and said nothing:
 * the fact is filed as an event, nobody's speech, and the opener reads the
 * work. Only where work was handed over as the talk opened: an event is no
 * answer to a question. */
export function marketingTalkHanded(t: MarketingTalk, fact: string,
  at: string): MarketingTalkMove {
  if (t.state !== "open" || t.ruler !== undefined || !t.handed) {
    return no("this talk does not wait for work to be handed over");
  }
  return yes({ ...add(t, t.to, "event", fact, at), state: "answered",
    answer: fact, answeredAt: at });
}

export function marketingTalkConfirm(t: MarketingTalk, by: string,
  line: string, at: string): MarketingTalkMove {
  if (t.state !== "answered") return no("nothing is answered to confirm");
  if (marketingTalkTakeBackOwed(t)) return no(OWED);
  if (!mayReply(t, by as Agent)) {
    return no(`this talk does not wait for ${by}`);
  }
  if (!marketingSpoken(line)) return no("a confirmation says something");
  const next = add(t, by as Agent, "confirm", line, at);
  // done when no confirmation is owed, whoever's move it was: a no its
  // side has since taken back with a yes is no longer owed an answer
  const done = t.ruler === undefined
    || (marketingTalkSides(next).length === 0
      && !marketingTalkTakeBackOwed(next));
  return yes(done ? { ...next, state: "confirmed" } : next);
}

/** A side that will not confirm a ruling: its words are kept as a turn,
 * and the talk still waits for it. */
export function marketingTalkRefused(t: MarketingTalk, by: string,
  text: string, at: string): MarketingTalkMove {
  if (!marketingTalkRuled(t) || !mayReply(t, by as Agent)) {
    return no(`no ruling waits for ${by}`);
  }
  return yes(add(t, by as Agent, "again", text, at));
}

const NOTHING = "a ruling says something: not punctuation, not the question";

/** No words, or the question said back. What a ruling means is judged by
 * those who must act on it. */
export const marketingTalkSaysNothing = (t: MarketingTalk, text: string) =>
  !marketingSpoken(text) || [t.question, ...t.turns
    .filter((x) => x.kind === "ask" || x.kind === "again").map((x) => x.text)]
    .some((q) => marketingSameWords(q, text));

/** The opener is not satisfied: the same talk asks again, or goes up. */
export function marketingTalkAgain(t: MarketingTalk, by: string,
  text: string, at: string): MarketingTalkMove {
  if (t.state !== "answered" || t.ruler !== undefined) {
    return no("a ruling or an open talk cannot be asked again");
  }
  if (by !== t.asker) return no(`only ${t.asker} may ask again`);
  // a decision is not argued; a cancelled task may reopen the matter
  const cancelled = t.cancelled !== undefined
    && since(t).every((x) => x.kind === "cancel");
  if (t.channel === "override" && !cancelled) {
    return no("the signer decided: confirm having the decision");
  }
  const next: MarketingTalk = { ...add(t, t.asker, "again", text, at),
    state: "open" };
  // counted since the last ruling: cancelling never starts them over
  const all = next.turns;
  const ruled = all.map((x) => x.kind).lastIndexOf("ruling");
  const rounds = all.slice(ruled + 1)
    .filter((x) => x.kind === "again").length;
  return yes(rounds < MARKETING_TALK_ROUNDS ? next
    : { ...next, ruler: marketingTalkRuler(t.asker, t.to) });
}

export function marketingTalkRule(t: MarketingTalk, by: string,
  text: string, at: string, stands?: boolean): MarketingTalkMove {
  if (marketingTalkTakeBackOwed(t)) return no(OWED);
  if (t.ruler === undefined
    || (marketingTalkRuled(t) && !marketingTalkNoDue(t))) {
    return no("no ruling is due");
  }
  if (by !== t.ruler) return no(`only ${t.ruler} rules this talk`);
  if (marketingTalkSaysNothing(t, text)) return no(NOTHING);
  // "does not stand" stays in force: a "stands" given to another question
  // is filed as an answer, and the take-back is asked as its own
  if (t.stands === false && stands === true) {
    return yes(add(add(t, t.ruler, "answer", text, at), t.ruler, "event",
      TAKE_BACK_ASKED, at));
  }
  const kept = stands ?? t.stands;
  // a new ruling says for itself whether the work stands
  const { stands: _, ...was } = t;
  return yes(closedWhereSaid({ ...add(was, t.ruler, "ruling", text, at),
    state: "answered", answer: text, answeredAt: at,
    ...(kept === undefined ? {} : { stands: kept }) }));
}

/** A ruling in the very words both sides have already said yes to leaves
 * nobody to ask: the talk is closed, never left open with no one owing. */
const closedWhereSaid = (t: MarketingTalk): MarketingTalk =>
  marketingTalkSides(t).length === 0 && !marketingTalkTakeBackOwed(t)
    ? { ...t, state: "confirmed" } : t;

export const TAKE_BACK_ASKED = "the earlier decision is asked about again";
const OWED = "the take-back question is not answered yet";

/** A "stands" came after "does not stand" and the manager has not said
 * yet whether the earlier decision is taken back. A person's release
 * drops the question, and the earlier decision stays. */
export function marketingTalkTakeBackOwed(t: MarketingTalk): boolean {
  const now = since(t);
  const last = now.map((x) => x.kind === "ruling"
    || (x.kind === "event" && (x.text === TAKE_BACK_ASKED
      || x.text === RETRY))).lastIndexOf(true);
  return now[last]?.text === TAKE_BACK_ASKED && now[last].kind === "event";
}

export const MARKETING_TALK_SILENT = "gave no words when asked";
/** A call that threw: counted as a silence, said as what it was. */
export const MARKETING_TALK_FAILED = "gave no answer: the service failed";
/** A reply that lacked a point is not silence: it is marked apart. */
export const MARKETING_SENT_BACK = "was sent back: ";

/** True where `x` records that `who` gave nothing that counts. */
export const marketingTalkNothing = (x: MarketingTalkTurn, who: string) =>
  x.kind === "event" && (x.text === `${who} ${MARKETING_TALK_SILENT}`
    || x.text === `${who} ${MARKETING_TALK_FAILED}`
    || x.text!.startsWith(`${who} ${MARKETING_SENT_BACK}`));
const UNCLEAR = "ruled without saying whether the work stands";

/** A turn that used one of `who`'s askings for `fact`: a reply sent back
 * uses one as a silence does. */
const used = (x: MarketingTalkTurn, who: string, fact: string) =>
  x.kind === "event" && (x.text === `${who} ${fact}`
    || (fact === MARKETING_TALK_SILENT
      && (x.text === `${who} ${MARKETING_TALK_FAILED}`
        || x.text!.startsWith(`${who} ${MARKETING_SENT_BACK}`))));

/** The turns since the last answer, try again, wake or ruling; `woken`
 * where a wake is what they start from. A new ruling gives a side its
 * askings afresh, never one that has already fallen silent. */
function sinceAsked(t: MarketingTalk, who: string,
  fact = MARKETING_TALK_SILENT,
  allowed = MARKETING_TALK_ASKS) {
  const now = since(t);
  const mine = (x: MarketingTalkTurn) => x.reasked === true && x.by === who;
  let from = -1, woken = false, asked = 0;
  now.forEach((x, i) => {
    const quiet = asked >= (woken ? 1 : allowed);
    // a wake gives one more asking only once the allowance is used
    if (mine(x) && quiet || x.kind === "answer" || freed(x)
      || (x.kind === "event" && x.text === RETRY)
      || (x.kind === "ruling" && !quiet)) {
      from = i;
      woken = mine(x);
      asked = 0;
    } else if (used(x, who, fact)) asked += 1;
  });
  return { turns: now.slice(from + 1), woken };
}

/** `who` was asked for `fact` as often as allowed: `allowed` asks, and
 * one only after a wake. */
function spent(t: MarketingTalk, who: string, fact: string,
  allowed: number): boolean {
  const { turns, woken } = sinceAsked(t, who, fact, allowed);
  return turns.filter((x) => used(x, who, fact)).length
    >= (woken ? 1 : allowed);
}

/** `who` said nothing as often as allowed: not called again until the
 * talk is woken or tried again. */
export const marketingTalkSilent = (t: MarketingTalk, who: string) =>
  spent(t, who, MARKETING_TALK_SILENT, MARKETING_TALK_ASKS);

/** The turns since the last answer, ruling, release or try. */
export function marketingTalkAfterWord(t: MarketingTalk) {
  const now = since(t) as (MarketingTalkTurn & { released?: boolean })[];
  return now.slice(now.map((x) => x.released === true || x.kind === "answer"
    || x.kind === "ruling" || (x.kind === "event" && x.text === RETRY))
    .lastIndexOf(true) + 1);
}

/** The ruler was asked as often as allowed and never said whether the
 * work stands: the talk waits for a person. */
export const marketingTalkUnclear = (t: MarketingTalk, by: string) =>
  spent(t, by, UNCLEAR, MARKETING_TALK_RULING_ASKS);

/** The seats a talk is held for by their silence. */
export const marketingTalkSilenced = (t: MarketingTalk): Agent[] =>
  marketingTalkWaits(t).filter((who) => marketingTalkSilent(t, who));

/** Kept on an open talk and on one whose ruling waits to be acted on. */
const note = (t: MarketingTalk, about: string, fact: string, at: string) =>
  marketingTalkDue(t) ? add(t, about as Agent, "event", fact, at)
    : marketingTalkEvent(t, about, fact, at);

/** One asking that brought no words, on record. */
export const marketingTalkUnheard = (t: MarketingTalk, who: string,
  at: string, failed = false) => endOpen(note(t, who,
  `${who} ${failed ? MARKETING_TALK_FAILED : MARKETING_TALK_SILENT}`, at),
who, "silent");

/** The call of `who` still open, if any, ended as `end`. */
function endOpen(t: MarketingTalk, who: string,
  end: "answered" | "silent"): MarketingTalk {
  if (!t.calls) return t;
  // only the call now ending: an older one left open died with its run
  const now = t.calls.map((c) => c.by === who).lastIndexOf(true);
  return { ...t, calls: t.calls.map((c, i) => c.by !== who
    || c.end !== undefined ? c : { ...c, end: i === now ? end : "failed" }) };
}

/** `next`, its new note holding the reply that could not be taken. */
const carrying = (t: MarketingTalk, next: MarketingTalk, reply?: string) =>
  next === t || !reply?.trim() ? next
    : { ...next, turns: next.turns.map((x, i) =>
      i === next.turns.length - 1 ? { ...x, reply } : x) };

/** One ruling that did not say whether the work stands, on record. */
export const marketingTalkVague = (t: MarketingTalk, by: string,
  at: string, reply?: string) =>
  carrying(t, note(t, by, `${by} ${UNCLEAR}`, at), reply);

/** A note of the record's own, never a seat's matter. */
export const marketingTalkBookkeeping = (x: MarketingTalkTurn) =>
  x.kind === "event" && (x.text === RETRY || x.reasked === true
    || x.text === TAKE_BACK_ASKED
    || x.text.endsWith(` ${MARKETING_TALK_SILENT}`)
    || x.text.endsWith(` ${MARKETING_TALK_FAILED}`)
    || x.text.endsWith(` ${UNCLEAR}`)
    || x.text.includes(` ${MARKETING_SENT_BACK}`));

/** "Try again": every seat may be asked afresh, within the same limits.
 * Words said with it are filed as their speaker's own turn. */
export const marketingTalkRetry = (t: MarketingTalk, at: string,
  said?: { by: string; words: string }): MarketingTalk => {
  const noted = note(t, t.asker, RETRY, at);
  const next = { ...noted, turns: noted.turns.map((x, i) =>
    i === noted.turns.length - 1 ? { ...x, tried: true } : x) };
  return said ? add(next, said.by as Agent, "ask", said.words, at) : next;
};

/** A fact filed by the maker's side while a ruling is acted on; `held`
 * where it stops the talk until a person releases it. */
export const marketingTalkOnRuling = (t: MarketingTalk, by: string,
  fact: string, at: string, held = false): MarketingTalk => ({ ...t,
  turns: [...t.turns, { by: by as Agent, kind: "event", text: fact, at,
    ...(held ? { refusal: true } : {}) }] });

/** True where acting on the ruling was stopped and not released. */
export const marketingTalkActStuck = (t: MarketingTalk): boolean => {
  const now = since(t);
  const tried = now.map((x) => x.kind === "event" && x.text === RETRY)
    .lastIndexOf(true);
  return now.slice(tried + 1)
    .some((x) => x.kind === "event" && x.refusal === true);
};

/** How often a held talk has been released. */
export const marketingTalkRetries = (t: MarketingTalk): number =>
  since(t).filter((x) => x.kind === "event" && x.text === RETRY).length;

/** How often a person has released this talk: the clock's own asking,
 * which carries nobody's words, is not counted. */
export const marketingTalkReleases = (t: MarketingTalk): number =>
  (t.turns ?? []).filter((x, i, all) => x.kind === "event"
    && x.text === RETRY && all[i + 1]?.kind === "ask").length;

/** Work ruled not to stand whose task was then cancelled: it stays held,
 * and nothing is bought to redo it. */
export const marketingTalkDropped = (t: MarketingTalk): boolean => {
  // a take-back adds rulings: the cancel is read from the first one on
  const turns = t.turns ?? [];
  const ruled = turns.findIndex((x) => x.kind === "ruling");
  return t.stands === false && ruled >= 0
    && turns.slice(ruled + 1).some((x) => x.kind === "cancel");
};

/** The manager asked, on a person's word, whether the decision on dropped
 * work is taken back. */
export function marketingTalkAskTakeBack(t: MarketingTalk,
  at: string): MarketingTalkMove {
  if (!marketingTalkDue(t) || !marketingTalkDropped(t)) {
    return no("no dropped work waits here");
  }
  return yes({ ...add(t, t.ruler!, "event", TAKE_BACK_ASKED, at),
    state: "answered" });
}

const LIFTS = "only the take-back lifts \"does not stand\"";

/** The ruler's answer to a question on the ruling: the ruling as it now
 * is. What stood before stays part of it, and both sides confirm it. */
export function marketingTalkRuleAnswer(t: MarketingTalk, by: string,
  text: string, at: string, stands: boolean): MarketingTalkMove {
  if (t.state !== "answered" || !marketingTalkRuled(t)) {
    return no("no ruling is being confirmed");
  }
  if (by !== t.ruler) return no(`only ${t.ruler} rules this talk`);
  if (marketingTalkSaysNothing(t, text)) return no(NOTHING);
  if (t.stands === false && stands && !marketingTalkTookBack(t)) {
    return no(LIFTS);
  }
  return yes({ ...add(t, t.ruler, "ruling", text, at),
    answer: t.answer?.split("\n").includes(text) ? t.answer
      : `${t.answer}\n${text}`, answeredAt: at, stands });
}

/** The ruler's answer where the one who asked still says no to the ruled
 * work: the ruling as it now is, to be confirmed by both sides again. */
export function marketingTalkRuledAgain(t: MarketingTalk, by: string,
  text: string, at: string, stands: boolean): MarketingTalkMove {
  if (!marketingTalkDue(t)) return no("no ruling waits to be acted on");
  if (by !== t.ruler) return no(`only ${t.ruler} rules this talk`);
  if (marketingTalkSaysNothing(t, text)) return no(NOTHING);
  if (stands && !marketingTalkTookBack(t)) return no(LIFTS);
  return yes(closedWhereSaid({ ...add(t, t.ruler, "ruling", text, at),
    state: "answered", answer: `${t.answer}\n${text}`, answeredAt: at,
    stands }));
}

/** A ruling that the work does not stand, not yet acted on. */
export const marketingTalkDue = (t: MarketingTalk): boolean =>
  t.state === "confirmed" && t.stands === false && t.acted === undefined
  && t.stopped === undefined;

/** The maker acted on such a ruling: what code knows of the act is an
 * event, and only words the maker returned are filed as its speech. */
export function marketingTalkActed(t: MarketingTalk,
  said: { event?: string; words?: string }, at: string): MarketingTalkMove {
  if (!marketingTalkDue(t)) return no("no ruling waits to be acted on");
  if (!said.event && !said.words) return no("nothing says what was done");
  let next = t;
  if (said.event) next = add(next, t.to, "event", said.event, at);
  if (said.words) next = add(next, t.to, "answer", said.words, at);
  return yes({ ...next, acted: at });
}

/** Such a ruling that stops the work: nothing was acted, so nothing is
 * filed as acted; the maker is told by an event and the time is kept. */
export function marketingTalkStopped(t: MarketingTalk,
  at: string): MarketingTalkMove {
  if (!marketingTalkDue(t)) return no("no ruling waits to be acted on");
  const next = add(t, t.to, "event", "The ruling stopped this work.", at);
  return yes({ ...next, stopped: at });
}

const FILED = "filed for the asker to read: ";

export const marketingTalkFiles = (x: MarketingTalkTurn) =>
  x.kind === "event" && x.text.startsWith(FILED);

/** A new version of the ruled work is filed and nobody has said yet
 * whether it does what was ruled (THE RULE (e)). */
export function marketingTalkFiled(t: MarketingTalk): boolean {
  let filed = false;
  for (const x of t.turns ?? []) {
    if (marketingTalkFiles(x)) filed = true;
    else if (marketingTalkAnswersWork(t, x)) filed = false;
  }
  return filed && marketingTalkDue(t);
}

export function marketingTalkFile(t: MarketingTalk, what: string,
  at: string): MarketingTalkMove {
  if (!marketingTalkDue(t)) return no("no ruling waits to be acted on");
  return yes(add(t, t.to, "event", FILED + what, at));
}

/** The one whose turn it is to read it has read it: only a yes, in own
 * words, is the act. One reading in the asker's place is noted so. */
export function marketingTalkRead(t: MarketingTalk, by: string,
  good: boolean, text: string, at: string): MarketingTalkMove {
  const reader = marketingTalkReader(t);
  if (!marketingTalkFiled(t) || (by !== t.asker && by !== reader)) {
    return no(`nothing filed waits for ${by}`);
  }
  const said = add(t, by as Agent, good ? "confirm" : "answer", text, at);
  const next = by === t.asker ? said : { ...said, turns: [
    ...said.turns.slice(0, -1), { ...said.turns.at(-1)!, takes: true }] };
  return yes(good ? { ...next, acted: at } : next);
}

/** How often the asker has not accepted what was filed. */
export function marketingTalkUnmet(t: MarketingTalk): number {
  const from = t.turns.findIndex((x) => x.kind === "event"
    && x.text.startsWith(FILED));
  return from < 0 ? 0 : t.turns.slice(from)
    .filter((x) => x.kind === "answer"
      && marketingTalkAnswersWork(t, x)).length;
}

/** The talk goes up before its third round, where the client may not be
 * kept waiting: the same ruler and the same end. */
export function marketingTalkRaise(t: MarketingTalk): MarketingTalkMove {
  if (t.state === "confirmed" || t.ruler !== undefined) {
    return no("this talk has ended or has gone up");
  }
  return yes({ ...t, state: "open",
    ruler: marketingTalkRuler(t.asker, t.to) });
}

/** A task that carried the talk is cancelled. The talk does not close:
 * it waits for its opener alone. */
export function marketingTalkCancel(t: MarketingTalk, by: string,
  words: string | undefined, at: string): MarketingTalkMove {
  if (t.state === "confirmed") return no("this talk has ended");
  // "does not stand" is lifted by the take-back alone: the ruling stays,
  // and the cancellation is a fact on it
  if (t.stands === false) {
    return yes(words === undefined ? t
      : add(t, by as Agent, "cancel", words, at));
  }
  // the ruling goes, and what it said of the work with it
  const { ruler: _r, choice: _c, stands: _s, ...rest } = t;
  const next = { ...rest, state: "answered" as const,
    cancelled: { by: by as Agent, at, after: t.turns.length } };
  return yes(words === undefined ? next
    : { ...add(next, by as Agent, "cancel", words, at),
      answer: words, answeredAt: at });
}

/** A reply of `who` that could not be taken, sent back with `why`; the
 * last asking says on record who left out what. */
export function marketingTalkSentBack(t: MarketingTalk, who: string,
  why: readonly string[], at: string, reply?: string): MarketingTalk {
  const next = carrying(t, note(t, who,
    `${who} ${MARKETING_SENT_BACK}${why.join(" ")}`, at), reply);
  return next === t || !marketingTalkSilent(next, who) ? next
    : note(next, who, `${who} left out: ${why.join(" ")}`, at);
}

/** What the last reply of `who` lacked, and the reply itself, for the
 * next asking. */
export function marketingTalkSentWhy(t: MarketingTalk, who: string):
  string[] {
  const mark = `${who} ${MARKETING_SENT_BACK}`;
  const last = sinceAsked(t, who).turns.filter((x) => x.kind === "event"
    && (x.text.startsWith(mark)
      || (x.text === `${who} ${UNCLEAR}` && x.reply !== undefined))).at(-1);
  if (!last) return [];
  const why = last.text.startsWith(mark) ? last.text.slice(mark.length)
    : "Your reply did not say whether the work stands.";
  return last.reply === undefined ? [why]
    : [why, `Your reply was: "${last.reply}"`];
}
