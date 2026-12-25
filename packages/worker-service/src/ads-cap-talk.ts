// The click cap is a matter between the PPC Specialist, who sets it with
// a reason, and the Performance Lead, who receives the plan (`click-cap`
// of org/talk-channels.json). No plan reaches the client, and no money is
// asked, until the Lead has confirmed both in its own words. A no hands
// its words back for a new cap; after three rounds the manager above both
// rules. A new budget is a new matter. Code writes no seat's words.
import { createHash } from "node:crypto";
import {
  marketingTalkAgain, marketingTalkAnswer, marketingTalkConfirm,
  marketingTalkEvent, marketingTalkOpen, marketingTalkUp,
  marketingTalkWaits, type MarketingTalk, type MarketingTalkMove,
} from "@payroll/engine/marketing";
import { marketingToldCut } from "@payroll/marketing/marketing";
import { bidOf } from "./ads-bid";
import type { AdsRun } from "./ads-core";
import type { AdsBid, AdsPlan, AdsPlatformPlan, CapAsk }
  from "./ads-ports";
import { fileMatter } from "./team-matter";

export const CAP_TALKS = "ads-cap-talk";
const LEAD = "performance-lead", SPECIALIST = "ppc-specialist";
/** Askings of a seat that says nothing usable, over every restart. */
const ASKINGS = 3;
type Kept = { talk: MarketingTalk; caps: Record<string, AdsBid>;
  /** Askings of each seat not yet answered. */
  silent: Record<string, number>; redone?: boolean; held?: string };
type Run = { r: AdsRun; kept: Kept; lines: AdsPlatformPlan[];
  save: () => Promise<void> };

const cut = (s: string) => marketingToldCut(s.trim(), 600);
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

/** One seat's answer: words and a plain yes or no, or it is asked again.
 * The asking is filed before the call, so a lost run counts too. A call
 * that fails said nothing: it is taken back, and a later tick asks. */
async function seat(o: Run, ask: CapAsk) {
  const call = o.r.p.capSeat;
  if (!call) throw held("no seat is joined to confirm it");
  const { silent } = o.kept;
  while ((silent[ask.role] ?? 0) < ASKINGS) {
    silent[ask.role] = (silent[ask.role] ?? 0) + 1;
    await o.save();
    const got = await call(o.r.client, o.r.order, ask)
      .catch(async (e: unknown) => {
        silent[ask.role]! -= 1;
        await o.save();
        throw e;
      });
    if (typeof got.yes === "boolean" && got.words.trim()) {
      delete silent[ask.role];
      return { yes: got.yes, words: cut(got.words) };
    }
  }
  throw held(`${ask.role} was asked ${ASKINGS} times and gave no answer`);
}

/** New caps for every line, from what was said against the last. */
async function again(o: Run, note: string) {
  const round = o.kept.talk.turns.filter((x) => x.kind === "again"
    || x.kind === "ruling").length;
  for (const l of o.lines) {
    o.kept.caps[l.platform] = await bidOf(o.r, l, note, round);
  }
}

/** The manager's ruling, then each side's own word on it. A cap ruled
 * not to stand is set once more before either side speaks. */
async function ruled(o: Run) {
  const next = await marketingTalkUp(o.kept.talk, {
    rule: async (t) => {
      const got = await seat(o, { role: t.ruler!, flag: "stands",
        question: "You are the manager above both. Does the click cap as "
          + "last set stand? Your ruling is final.",
        material: `${history(t)}\n${shown(o)}` });
      return { stands: got.yes, words: got.words };
    },
    have: async (who, t) => {
      if (t.stands === false && !o.kept.redone) {
        await again(o, cut(t.turns.filter((x) => x.kind === "ruling")
          .at(-1)!.text));
        o.kept.redone = true;
        await o.save();
      }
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
        : marketingTalkAgain)(t, LEAD, got.words, o.r.at));
    } else {
      await again(o, t.turns.filter((x) => x.kind === "again").at(-1)!.text);
      o.kept.talk = took(marketingTalkAnswer(marketingTalkEvent(t,
        SPECIALIST, cut(shown(o)), o.r.at), SPECIALIST,
      cut(o.lines.map((l) => o.kept.caps[l.platform]!.why).join("; ")),
      o.r.at));
    }
    await o.save();
  }
}

/** A new matter's talk, opened on the specialist's own reason. */
function opened(r: AdsRun, matter: string,
  lines: AdsPlatformPlan[]): Kept {
  return { silent: {},
    caps: Object.fromEntries(lines.map((l) => [l.platform, l.bid!])),
    talk: marketingTalkOpen({
      id: `${r.order}/click-cap/${matter}`.slice(-120), client: r.client,
      channel: "click-cap", opener: LEAD, to: SPECIALIST,
      jobNumber: r.order, event: "answerer",
      question: "A click cap was set for the ad plan.",
      answered: cut(lines.map((l) => l.bid!.why).join("; ")) }, r.at) };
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
    ?? opened(r, matter, lines);
  const o: Run = { r, kept, lines,
    save: () => r.e.records.put(CAP_TALKS, key, kept) };
  await o.save();
  try {
    if (kept.held) throw new Error(kept.held);
    await settle(o);
  } catch (e) {
    const why = (e as Error).message;
    await o.save();
    await fileMatter(r.e, `${r.client}/${r.order}/ads-click-cap/held`, {
      client: r.client, order: r.order, kind: "ads-held",
      reasons: [why.slice(0, 200)], at: r.at });
    throw e;
  }
  for (const l of lines) l.bid = kept.caps[l.platform]!;
}
