// The click cap is between the PPC Specialist, who sets it with a reason,
// and the Performance Lead, who receives the plan (`click-cap` of
// org/talk-channels.json). No plan reaches the client, and no money is
// asked, until the Lead has confirmed both in its own words. A no brings a
// new cap; after three rounds the manager above rules. A silent seat is
// asked at the talk's wake times, without end. Code writes no seat's words.
import { createHash } from "node:crypto";
import { marketingSpoken, MARKETING_RULING_STANDS as STANDS }
  from "@payroll/contract";
import { marketingRuling } from "@payroll/contract/ruling";
import {
  marketingTalkAgain, marketingTalkAnswer, marketingTalkConfirm,
  marketingTalkCalled, marketingTalkCallEnded,
  marketingTalkEvent, marketingTalkNeedsPerson, marketingTalkNoes,
  marketingTalkOpen, marketingTalkSilent, marketingTalkUnheard,
  marketingTalkSides, marketingTalkUp, marketingTalkWaits, type MarketingTalk,
  type MarketingTalkMove, marketingSeenText, type MarketingSeen,
} from "@payroll/engine/marketing";
import { marketingJobSeen, marketingTalkRowsDone, marketingTalkWoken }
  from "@payroll/marketing/marketing";
import { ASKS as SPECIALIST_ASKS, bidOf } from "./ads-bid";
import type { AdsRun } from "./ads-core";
import type { AdsBid, AdsPlan, AdsPlatformPlan, CapAsk }
  from "./ads-ports";
import { fileMatter } from "./team-matter";

export const CAP_TALKS = "ads-cap-talk";
const LEAD = "performance-lead", SPECIALIST = "ppc-specialist";
/** The least time between two first askings of a seat: each pass makes
 * one. */
const GAP_MS = 60_000;
type Kept = { talk: MarketingTalk; caps: Record<string, AdsBid>;
  /** When each seat not yet answered was last asked. */
  asked: Record<string, string>;
  redone?: boolean; why?: string };
type Run = { r: AdsRun; kept: Kept; lines: AdsPlatformPlan[];
  save: () => Promise<void> };

const whole = (s: string) => s.trim();
const took = (m: MarketingTalkMove) => {
  if (!m.ok) throw new Error(`the click cap talk refused a move: ${m.why}`);
  return m.talk;
};
class Waits extends Error {} // only waiting: no reason of its own
const held = (why: string) =>
  new Error(`the click cap is held, its talk not confirmed: ${why}`);
const shown = (o: Run) => o.lines.map((l) => {
  const cap = o.kept.caps[l.platform]!;
  return `${l.platform}: click cap AED ${cap.aed} a click, `
    + `AED ${l.dailyAed} a day for ${l.days} days. Reason: ${cap.why}`;
}).join("\n");
const history = (t: MarketingTalk) => t.turns.map((x) =>
  `${x.by} ${x.kind}: ${x.text}`).join("\n");

/** Throws where `who` has had every asking and its wake time has not
 * come. */
function due(o: Run, who: string) {
  if (marketingTalkSilent(o.kept.talk, who)) {
    throw new Waits(held(`${who} gave no answer and is asked again later`)
      .message);
  }
}

type Role = MarketingTalk["asker"];
/** The talk with the call of `who` on its record, as the one way files it,
 * and with that call answered. */
const called = (o: Run, who: string) => marketingTalkCalled(o.kept.talk,
  who as Role, who === o.kept.talk.ruler ? "ruling" : "yes", o.r.at);
const answered = (t: MarketingTalk, who: string) =>
  marketingTalkCallEnded(t, who as Role, "answered");

/** One seat's words and yes or no. The asking goes on the talk as
 * unanswered before the call; it comes off only as the talk takes the
 * answer, the move being made on the talk as it stood before. */
async function seat(o: Run, ask: CapAsk) {
  const call = o.r.p.capSeat;
  if (!call) throw held("no seat is joined to confirm it");
  due(o, ask.role);
  const { asked } = o.kept;
  const was = asked[ask.role];
  if (was && Date.parse(o.r.at) - Date.parse(was) < GAP_MS) {
    throw new Waits(held(`${ask.role} is asked again at a later pass`)
      .message);
  }
  asked[ask.role] = o.r.at;
  const rung = called(o, ask.role);
  o.kept.talk = marketingTalkUnheard(rung, ask.role, o.r.at);
  await o.save();
  const got = await call(o.r.client, o.r.order, ask);
  if (typeof got.yes !== "boolean" || !marketingSpoken(got.words)) {
    throw held(`${ask.role} gave no answer`);
  }
  delete asked[ask.role];
  o.kept.talk = answered(rung, ask.role);
  return { yes: got.yes, words: whole(got.words), points: got.points };
}

/** A specialist whose paid askings are used up is silent on the talk. */
function hushed(o: Run) {
  const spent = o.lines.some((l) => {
    const b = o.r.s.bids?.[`${l.platform}:again`];
    return b !== undefined && !b.said && b.tries >= SPECIALIST_ASKS;
  });
  let t = o.kept.talk;
  while (spent && !marketingTalkSilent(t, SPECIALIST)) {
    t = marketingTalkUnheard(t, SPECIALIST, o.r.at);
  }
  o.kept.talk = t;
}

/** The specialist's asking, its silence on record: not asked before its
 * wake time, and a lost or unusable answer counts. */
async function remake(o: Run, note: string) {
  due(o, SPECIALIST);
  o.kept.talk = called(o, SPECIALIST);
  try {
    await again(o, note);
    o.kept.talk = answered(o.kept.talk, SPECIALIST);
  } catch (e) {
    o.kept.talk = marketingTalkUnheard(o.kept.talk, SPECIALIST, o.r.at);
    hushed(o);
    throw e;
  }
}

/** New caps for every line, from what was said against the last. */
async function again(o: Run, note: string) {
  const round = o.kept.talk.turns.filter((x) => x.kind === "again"
    || x.kind === "ruling").length;
  for (const l of o.lines) {
    // the specialist changes the cap that was said against
    o.kept.caps[l.platform] = await bidOf(o.r,
      { ...l, bid: o.kept.caps[l.platform]! }, note, round);
  }
}

/** The manager's ruling, then each side's own word on it. A cap ruled
 * not to stand is set once more before either side speaks. */
async function ruled(o: Run) {
  const cased = (t: MarketingTalk, seen?: MarketingSeen) =>
    `${marketingSeenText(seen!)}\nThe talk:\n${history(t)}`;
  const next = await marketingTalkUp(o.kept.talk, {
    seen: () => marketingJobSeen(o.r.e.host.ports.store, o.r.client,
      o.r.order, shown(o), undefined, o.r.cfg.form),
    rule: marketingRuling(async (t, seen) => {
      const got = await seat(o, { role: t.ruler!, flag: "stands",
        question: "You are the manager above both. Does the click cap as "
          + "last set stand? Your ruling is final.",
        material: cased(t, seen) });
      return { stands: got.yes, words: got.words, points: got.points };
    }),
    takeBack: marketingRuling(async (t: MarketingTalk, q: string,
      seen?: MarketingSeen) => {
      const got = await seat(o, { role: t.ruler!, flag: "takeBack",
        question: q, material: cased(t, seen) });
      return { takeBack: got.yes, words: got.words, points: got.points };
    }),
    have: async (who, t) => {
      if (t.stands === false && !o.kept.redone) {
        await remake(o, whole(t.turns.filter((x) => x.kind === "ruling")
          .at(-1)!.text));
        o.kept.redone = true;
        await o.save();
      }
      const got = await seat(o, { role: who, flag: "confirmed",
        question: `The manager has ruled on the click cap. ${STANDS} `
          + "Answer yes with what you now do; no only to ask that thing.",
        material: `${history(t)}\n${shown(o)}` });
      return { confirmed: got.yes, words: got.words, points: got.points };
    },
  }, () => o.r.at, async (t) => {
    o.kept.talk = t;
    await o.save();
  });
  if (next.state !== "confirmed") {
    const who = marketingTalkSides(next).join(" and ");
    // a question, as silence, waits: the clock asks again
    throw held(`${who} ${marketingTalkNoes(next).length
      ? "still asks about" : "gave no answer on"} the ruling`);
  }
}

/** The talk from where it stands to its confirmation. */
async function settle(o: Run) {
  while (o.kept.talk.state !== "confirmed") {
    const t = o.kept.talk;
    if (t.ruler !== undefined) {
      await ruled(o);
      continue;
    }
    if (t.state === "answered") {
      const got = await seat(o, { role: LEAD, flag: "confirmed",
        question: "You receive this ad plan from your PPC Specialist. Do "
          + "you confirm the click cap and its reason?",
        material: shown(o) });
      o.kept.talk = took((got.yes ? marketingTalkConfirm
        : marketingTalkAgain)(o.kept.talk, LEAD, got.words, o.r.at));
    } else {
      await remake(o, t.turns.filter((x) => x.kind === "again").at(-1)!.text);
      o.kept.talk = took(marketingTalkAnswer(marketingTalkEvent(o.kept.talk,
        SPECIALIST, whole(shown(o)), o.r.at), SPECIALIST,
      whole(o.lines.map((l) => o.kept.caps[l.platform]!.why).join("; ")),
      o.r.at));
    }
    await o.save();
  }
}

/** The order's job number, as the client and the team know it; the
 * order's id where no job is opened for it. */
async function numberOf(r: AdsRun) {
  const l = await r.e.host.ports.store.list(r.client, "job");
  const job = l.ok ? l.records.map((x) => x.record)
    .find((j) => j.order === r.order) : undefined;
  return job?.number ?? r.order;
}

/** The talk's id: the order and the matter, or, past the longest id a
 * talk takes, a hash of the order, so two orders never share one. */
export function capTalkId(order: string, matter: string) {
  const id = `${order}/click-cap/${matter}`;
  if (id.length <= 120) return id;
  const of = createHash("sha256").update(order).digest("hex");
  return `click-cap/${of.slice(0, 32)}/${matter}`;
}

/** A new matter's talk, opened on the specialist's own reason. */
function opened(r: AdsRun, matter: string,
  lines: AdsPlatformPlan[], number: string): Kept {
  return { asked: {},
    caps: Object.fromEntries(lines.map((l) => [l.platform, l.bid!])),
    talk: marketingTalkOpen({
      id: capTalkId(r.order, matter), client: r.client,
      channel: "click-cap", opener: LEAD, to: SPECIALIST,
      jobNumber: number, event: "answerer",
      question: "A click cap was set for the ad plan.",
      answered: whole(lines.map((l) => l.bid!.why).join("; ")) }, r.at) };
}

/** A silent seat whose time has come is put on the talk to be asked
 * once more; the specialist's paid question opens for that one asking. */
async function wake(o: Run) {
  const next = await marketingTalkWoken(o.r.e.host.ports.store,
    o.r.client, o.kept.talk, o.r.at);
  if (next === o.kept.talk) return;
  const woke = next.turns.slice(o.kept.talk.turns.length);
  o.kept.talk = next;
  // a redo still owed is reached by whichever side is woken
  const owed = next.stands === false && !o.kept.redone;
  if (woke.some((x) => x.by === SPECIALIST || (owed && x.reasked))) {
    tries(o, SPECIALIST_ASKS - 1);
  }
  await o.save();
}

/** The unanswered paid questions, set to `n` askings used. */
function tries(o: Run, n: number) {
  for (const l of o.lines) {
    const b = o.r.s.bids?.[`${l.platform}:again`];
    if (b && !b.said) b.tries = Math.min(b.tries, n);
  }
}

/** An answer to the alarm opens the talk anew, every count at zero. */
async function release(o: Run) {
  const next = await o.r.p.capDoor?.released(o.r.client, o.kept.talk);
  if (!next || next.turns.length === o.kept.talk.turns.length) return;
  o.kept.talk = next;
  o.kept.asked = {};
  tries(o, 0);
  await o.save();
}

/** The reason whole, and how often a seat was asked: a row's 400 signs are
 * an aim, never a limit, so neither is left out. */
function counted(t: Kept["talk"], row: string) {
  // each asking that brought nothing left the engine's mark of silence
  const marks = (by: string, at: string) => [false, true].map((failed) =>
    marketingTalkUnheard(t, by, at, failed).turns.at(-1)!.text);
  const n = t.turns.filter((x) => marks(x.by, x.at).includes(x.text)).length;
  return n > 1 ? `${row} (asked ${n} times)` : row;
}

/** The order's alarm for a held talk; the team's list where no door is
 * joined. */
async function alarm(o: Run, error: string) {
  const { r } = o;
  // whole, on the one line these fields take
  const why = error.replace(/\s+/g, " ").trim();
  if (r.p.capDoor) {
    if (!await r.p.capDoor.held(r.client, o.kept.talk,
      counted(o.kept.talk,
        `order ${o.kept.talk.jobNumber}, the click cap: ${why}`), r.at,
      r.order)) {
      throw new Error(`no alarm could be raised on ${o.kept.talk.id}`);
    }
    return;
  }
  await fileMatter(r.e, `${r.client}/${r.order}/ads-click-cap/held`, {
    seat: "ppc-specialist", client: r.client, order: r.order, kind: "ads-held",
    reasons: [`order ${o.kept.talk.jobNumber}: ${why}`],
    at: r.at });
}

/** Every capped line of the plan confirmed, in one talk; its caps are
 * then the plan's. Throws while it is not. */
export async function confirmCaps(r: AdsRun, plan: AdsPlan):
Promise<void> {
  const lines = plan.platforms.filter((l) => l.bid);
  if (lines.length === 0) return;
  const matter = createHash("sha256").update(JSON.stringify(lines.map(
    (l) => r.s.bids?.[l.platform]?.key))).digest("hex").slice(0, 12);
  const key = `${r.client}/${r.order}/${matter}`;
  const kept = await r.e.records.get<Kept>(CAP_TALKS, key)
    ?? opened(r, matter, lines, await numberOf(r));
  const o: Run = { r, kept, lines,
    save: () => r.e.records.put(CAP_TALKS, key, kept) };
  await o.save();
  await release(o);
  await wake(o);
  try {
    await settle(o);
  } catch (e) {
    // the recorded reason, never a note of waiting
    const { message } = e as Error;
    if (!(e instanceof Waits)) kept.why = message;
    await o.save();
    if (marketingTalkNeedsPerson(kept.talk)) {
      await alarm(o, kept.why ?? message);
    }
    throw e;
  }
  await marketingTalkRowsDone(r.e.host.ports.store, r.client, [kept.talk],
    r.at);
  for (const l of lines) l.bid = kept.caps[l.platform]!;
}
