// The click cap is a matter between the PPC Specialist, who sets it with
// a reason, and the Performance Lead, who receives the plan (`click-cap`
// of org/talk-channels.json). No plan reaches the client, and no money is
// asked, until the Lead has confirmed both in its own words. A no hands
// its words back for a new cap; after three rounds the manager above both
// rules. A new budget is a new matter. Code writes no seat's words.
import { createHash } from "node:crypto";
import { MARKETING_TALK_ROUNDS } from "@payroll/contract";
import { marketingRuling } from "@payroll/contract/ruling";
import {
  marketingMarkOf, marketingTalkAgain, marketingTalkAnswer,
  marketingTalkConfirm, marketingTalkDue, marketingTalkEvent,
  marketingTalkFile, marketingTalkFiled, marketingTalkRead,
  marketingTalkRuledAgain, marketingTalkOpen, marketingTalkUp,
  marketingTalkWaits, type MarketingTalk, type MarketingTalkMove,
} from "@payroll/engine/marketing";
import { ASKS as SPECIALIST_ASKS, bidOf } from "./ads-bid";
import { capAlarm, capTalkId, numberOf } from "./ads-cap-record";
import type { AdsRun } from "./ads-core";
import type { AdsBid, AdsPlan, AdsPlatformPlan, CapAsk }
  from "./ads-ports";

export const CAP_TALKS = "ads-cap-talk";
const LEAD = "performance-lead", SPECIALIST = "ppc-specialist";
/** Askings of a seat that brings nothing usable, over every restart,
 * and the least time between two: each pass makes one. */
const ASKINGS = 3, GAP_MS = 60_000;
type Kept = { talk: MarketingTalk; caps: Record<string, AdsBid>;
  /** Askings of each seat not yet answered, and when the last was. */
  asked: Record<string, { n: number; at: string }>;
  held?: string };
type Run = { r: AdsRun; kept: Kept; lines: AdsPlatformPlan[];
  save: () => Promise<void> };

export { capTalkId };

const whole = (s: string) => s.trim();
const took = (m: MarketingTalkMove) => {
  if (!m.ok) throw new Error(`the click cap talk refused a move: ${m.why}`);
  return m.talk;
};
const held = (why: string) =>
  new Error(`the click cap is held, its talk not confirmed: ${why}`);
const shown = (o: Run) => o.lines.map((l) => {
  const cap = o.kept.caps[l.platform]!;
  return `${l.platform}: click cap AED ${cap.aed} a click, `
    + `AED ${l.dailyAed} a day for ${l.days} days. Reason: ${cap.why}`;
}).join("\n");
const history = (t: MarketingTalk) => t.turns.map((x) =>
  `${x.by} ${x.kind}: ${x.text}`).join("\n");

/** One seat's answer: words and a plain yes or no. The asking is filed
 * before the call, so one that throws or is lost counts too; a pass that
 * brings no answer ends there. */
async function seat(o: Run, ask: CapAsk) {
  const call = o.r.p.capSeat;
  if (!call) throw held("no seat is joined to confirm it");
  const { asked } = o.kept;
  const was = asked[ask.role];
  if (was && was.n >= ASKINGS) {
    throw held(`${ask.role} was asked ${ASKINGS} times and gave no answer`);
  }
  if (was && Date.parse(o.r.at) - Date.parse(was.at) < GAP_MS) {
    throw held(`${ask.role} is asked again at a later pass`);
  }
  asked[ask.role] = { n: (was?.n ?? 0) + 1, at: o.r.at };
  await o.save();
  const got = await call(o.r.client, o.r.order, ask);
  if (typeof got.yes !== "boolean" || !got.words.trim()) {
    throw held(`${ask.role} gave no answer`);
  }
  delete asked[ask.role];
  return { yes: got.yes, words: whole(got.words) };
}

/** New caps for every line, from what was said against the last. */
async function again(o: Run, note: string) {
  const round = o.kept.talk.turns.filter((x) => x.kind === "again"
    || x.kind === "ruling").length;
  for (const l of o.lines) {
    o.kept.caps[l.platform] = await bidOf(o.r, l, note, round);
  }
}

const figures = (o: Run) => marketingMarkOf(o.lines.map((l) =>
  o.kept.caps[l.platform]!.aed));

/** The turns since the manager last ruled. */
const sinceRuling = (t: MarketingTalk) => t.turns.slice(t.turns
  .map((x) => x.kind).lastIndexOf("ruling") + 1);
const noes = (t: MarketingTalk) => sinceRuling(t)
  .filter((x) => x.by === LEAD && x.kind === "answer");
const lastRuling = (t: MarketingTalk) => whole(t.turns
  .filter((x) => x.kind === "ruling").at(-1)!.text);

/** The specialist changes the cap: the figure itself, one asking a pass,
 * with the ruling and the Lead's last reason, then held. */
async function redo(o: Run) {
  const { asked } = o.kept, t = o.kept.talk;
  const was = asked[SPECIALIST], n = was?.n ?? 0;
  if (n >= ASKINGS) {
    throw held(`the click cap is unchanged after ${ASKINGS} askings`);
  }
  if (was && Date.parse(o.r.at) - Date.parse(was.at) < GAP_MS) {
    throw held("the specialist is asked again at a later pass");
  }
  const no = noes(t).at(-1)?.text;
  const before = figures(o);
  await again(o, lastRuling(t)
    + (no ? ` The Lead did not pass the last cap: ${no}` : "")
    + (n ? ` The click cap is unchanged and must change (asking ${n + 1} `
      + `of ${ASKINGS}).` : ""));
  if (figures(o) === before) {
    asked[SPECIALIST] = { n: n + 1, at: o.r.at };
    await o.save();
    throw held("the click cap is unchanged since the ruling");
  }
  delete asked[SPECIALIST];
  o.kept.talk = took(marketingTalkFile(t, shown(o), o.r.at));
  await o.save();
}

/** After a third no the manager rules again; after a third more, the
 * plan is held. */
async function up(o: Run) {
  const t = o.kept.talk;
  if (t.turns.filter((x) => x.kind === "ruling").length > 1) {
    o.kept.held = held("the Lead passed no cap, ruled on twice").message;
    throw new Error(o.kept.held);
  }
  const got = await marketingRuling(() => seat(o, { role: t.ruler!,
    flag: "stands", question: "The Lead has passed none of the new caps. "
      + "Does the click cap as last set stand? Your ruling is final.",
    material: `${history(t)}\n${shown(o)}` }))();
  o.kept.talk = took(marketingTalkRuledAgain(t, t.ruler!, got.words,
    o.r.at, got.yes));
  await o.save();
}

/** A ruling "does not stand" is acted on by a changed cap that the Lead
 * passes in its own words; a no goes back with its reason. */
async function act(o: Run) {
  const t = o.kept.talk;
  if (marketingTalkFiled(t)) {
    const got = await seat(o, { role: LEAD, flag: "confirmed",
      question: "The manager ruled that the click cap does not stand; the "
        + "cap below is the new one. Do you pass it?",
      material: `${history(t)}\n${shown(o)}` });
    o.kept.talk = took(marketingTalkRead(t, LEAD, got.yes, got.words,
      o.r.at));
    await o.save();
  } else if (noes(t).length >= MARKETING_TALK_ROUNDS) {
    await up(o);
  } else {
    await redo(o);
  }
}

/** The manager's ruling, then each side's own word on it. */
async function ruled(o: Run) {
  const next = await marketingTalkUp(o.kept.talk, {
    rule: marketingRuling(async (t) => {
      const got = await seat(o, { role: t.ruler!, flag: "stands",
        question: "You are the manager above both. Does the click cap as "
          + "last set stand? Your ruling is final.",
        material: `${history(t)}\n${shown(o)}` });
      return { stands: got.yes, words: got.words };
    }),
    have: async (who, t) => {
      const got = await seat(o, { role: who, flag: "confirmed",
        question: "The manager has ruled on the click cap. Do you accept "
          + "the ruling and work by it?",
        material: `${history(t)}\n${shown(o)}` });
      return { confirmed: got.yes, words: got.words };
    },
  }, () => o.r.at, async (t) => {
    o.kept.talk = t;
    await o.save();
  });
  // a refusal of the ruling is final: no seat is called on it again
  if (next.state !== "confirmed") {
    const no = held(`${marketingTalkWaits(next).join(" and ")} did not `
      + "accept the ruling");
    o.kept.held = no.message;
    throw no;
  }
}

/** The talk from where it stands to its confirmation. */
async function settle(o: Run) {
  while (o.kept.talk.state !== "confirmed"
    || marketingTalkDue(o.kept.talk)) {
    const t = o.kept.talk;
    if (marketingTalkDue(t)) {
      await act(o);
      continue;
    }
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
        : marketingTalkAgain)(t, LEAD, got.words, o.r.at));
    } else {
      await again(o, t.turns.filter((x) => x.kind === "again").at(-1)!.text);
      o.kept.talk = took(marketingTalkAnswer(marketingTalkEvent(t,
        SPECIALIST, whole(shown(o)), o.r.at), SPECIALIST,
      whole(o.lines.map((l) => o.kept.caps[l.platform]!.why).join("; ")),
      o.r.at));
    }
    await o.save();
  }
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

/** Held for good until the alarm is answered: a seat or the specialist
 * has had every asking, or the ruling was refused. */
const spent = (o: Run) => o.kept.held !== undefined
  || Object.values(o.kept.asked).some((a) => a.n >= ASKINGS)
  || o.lines.some((l) => {
    const b = o.r.s.bids?.[`${l.platform}:again`];
    return b !== undefined && !b.said && b.tries >= SPECIALIST_ASKS;
  });

/** An answer to the alarm opens the talk anew, every count at zero. */
async function release(o: Run) {
  const next = await o.r.p.capDoor?.released(o.r.client, o.kept.talk);
  if (!next || next.turns.length === o.kept.talk.turns.length) return;
  o.kept.talk = next;
  o.kept.asked = {};
  delete o.kept.held;
  for (const l of o.lines) {
    const b = o.r.s.bids?.[`${l.platform}:again`];
    if (b && !b.said) b.tries = 0;
  }
  await o.save();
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
  try {
    if (kept.held) throw new Error(kept.held);
    await settle(o);
  } catch (e) {
    await o.save();
    if (spent(o)) await capAlarm(r, kept.talk, (e as Error).message);
    throw e;
  }
  for (const l of lines) l.bid = kept.caps[l.platform]!;
}
