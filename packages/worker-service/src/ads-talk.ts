// The talk between the ads' blind reader and their writer (the
// `ad-reading` channel of org/talk-channels.json). What a reader does
// not pass goes back to the writer; the same reader reads the rewrite,
// and only its pass confirms. Three rewrites not passed go up to the
// lowest manager above both, whose ruling both act on. No ad reaches the
// client while its talk is not confirmed.
import {
  marketingTalkAgain, marketingTalkConfirm, marketingTalkEvent,
  marketingTalkHanded, marketingTalkOpen, marketingTalkRule,
  marketingTalkUp, marketingTalkWaits, type MarketingTalk,
} from "@payroll/engine/marketing";
import { marketingToldCut } from "@payroll/marketing/marketing";
import {
  GATE, readCreative, type PanelRead, type Read,
} from "./ads-preflight";
import { ownWords } from "./own-words";
import type { AdsCreative, AdsPlan } from "./ads-ports";
import type { CreativeMaker } from "./ads-preview";
import type { JobEnv } from "./jobs";

export const ADS_TALKS = "ads-talk";
const READER = "quality-reviewer", WRITER = "copywriter";
/** A turn holds 600; a longer one is told as cut. */
const cut = (s: string) => marketingToldCut(s, 600);

export type AdsTalks = { creatives: AdsCreative[];
  talks: MarketingTalk[];
  /** Talks whose ruling let the ad be shown; any other ruled ad is held. */
  shown: string[] };
export type AdsTalkRun = { env: Pick<JobEnv, "records">; key: string;
  client: string; order: string; plan: AdsPlan; write: CreativeMaker;
  read: PanelRead; now: () => string };

/** What the reader did not pass. A reader that failed raised nothing: it
 * is not a point and not a pass. */
const open = (r: Read) => r.readings.filter((x) => !x.clear
  && x.verdict !== "failed");
/** Its own words on them; "" while any of them came with none. */
const openWords = (r: Read) => open(r).some((x) => !x.why.trim()) ? ""
  : open(r).map((x) => x.why.trim()).join("; ");
/** The same, each named by its criterion: what code made of the
 * reading, filed as an event and handed to the writer as its note. */
const points = (r: Read) => open(r)
  .map((x) => `${x.criterion}: ${x.why}`).join("; ");
const REDONE = "the ad was rewritten to the ruling: ";
const noteOf = (t: MarketingTalk) => (t.turns!.filter((x) =>
  x.kind === "event" && x.by === t.asker).at(-1) ?? t.turns!.at(-1)!).text;
const lost = (r: Read) => r.readings.some((x) => x.verdict === "failed");

function moved(m: ReturnType<typeof marketingTalkAgain>): MarketingTalk {
  if (!m.ok) throw new Error(`the ads talk refused a move: ${m.why}`);
  return m.talk;
}

const whys = (r: Read) => r.readings.map((x) => x.why.trim())
  .filter(Boolean).join("; ");

/** The reader's reading of the rewrite, in its own words. */
async function reread(o: AdsTalkRun, ad: AdsCreative) {
  return ownWords(async () => {
    const r = await readCreative(o.read, ad);
    if (lost(r)) throw new Error("the reader of the ad gave no reading: "
      + "its talk with the writer is not confirmed");
    return r;
  }, (r) => r.readings.some((x) => !x.clear && !x.why.trim()) ? ""
    : whys(r), "the reader of the ad");
}

/** The writer's next version of one ad, its answer in the talk. */
async function rewrite(o: AdsTalkRun, old: AdsCreative, note: string) {
  const made = await o.write(o.client, o.order, o.plan,
    { note, old, from: "reader" });
  const next = made.find((c) => c.id === old.id);
  if (!next) throw new Error(`the writer gave no new ${old.platform} ad`);
  return next;
}

const said = (c: AdsCreative) => cut([c.text.en, c.text.ar]
  .filter(Boolean).join(" / "));

/** Runs one talk from where it stands to its confirmation. */
async function settle(o: AdsTalkRun, state: AdsTalks, i: number,
  n: number, save: () => Promise<void>) {
  while (state.talks[i]!.state !== "confirmed") {
    let t = state.talks[i]!;
    const at = o.now();
    if (t.ruler !== undefined) await ruled(o, state, i, n, save);
    else if (t.state === "open") {
      const c = await rewrite(o, state.creatives[n]!, noteOf(t));
      state.creatives[n] = c;
      state.talks[i] = moved(marketingTalkHanded(t,
        cut(`the ad was rewritten: ${said(c)}`), at));
    } else {
      const r = await reread(o, state.creatives[n]!);
      t = !open(r).length
        ? moved(marketingTalkConfirm(t, t.asker, cut(whys(r)), at))
        : marketingTalkEvent(moved(marketingTalkAgain(t, t.asker,
          cut(openWords(r)), at)), t.asker, cut(points(r)), at);
      state.talks[i] = t;
    }
    await save();
  }
}

/** The manager's ruling, the ad redone to it, then each side's own word
 * on it, through the engine's reader: a no is filed and holds. */
async function ruled(o: AdsTalkRun, state: AdsTalks, i: number,
  n: number, save: () => Promise<void>) {
  const t = state.talks[i]!;
  const at = o.now(), history = t.turns!.map((x) =>
    `${x.by} ${x.kind}: ${x.text}`).join("\n");
  const seat = (role: string, question: string) => ownWords(async () => {
    const r = await o.read({ role, question, material: history });
    if (r.verdict === "failed") throw new Error("the talk on the ad got "
      + "no answer: it is not confirmed");
    return r;
  }, (r) => r.why, "the seat on the ad's talk");
  if (!t.turns!.some((x) => x.kind === "ruling")) {
    const decided = await seat("You are the manager above the writer and the "
      + "reader of a paid ad. Your ruling is final.", "May the ad as last "
      + "written be shown to the client? Say clear to show it, stop to "
      + "hold it, and why in one sentence.");
    if (decided.verdict === "clear") (state.shown ??= []).push(t.id);
    state.talks[i] = moved(marketingTalkRule(t, t.ruler!,
      cut(decided.why), at));
    return;
  }
  if (marketingTalkWaits(t).includes(t.to)
    && !t.turns!.some((x) => x.text.startsWith(REDONE))) {
    const c = await rewrite(o, state.creatives[n]!,
      `the manager ruled: ${t.answer}`);
    state.creatives[n] = c;
    state.talks[i] = marketingTalkEvent(t, t.to, cut(REDONE + said(c)), at);
    return;
  }
  const next = await marketingTalkUp(t, {
    rule: async () => t.answer!,
    have: async (who) => {
      // no answer is no words: the other side is still asked
      const r = await o.read({ material: history, role: who === t.to
        ? "You write paid social ads and answered points on this one."
        : "You read paid social ads and raised points on this one.",
      question: who === t.to
        ? "The manager has ruled. Say clear if you accept the ruling and "
        + "work by it, stop if not, and in one sentence what you now do."
        : "The manager has ruled. Say clear if you have "
        + "the ruling and accept it, stop if not, and in one sentence what "
        + "you now accept." });
      return { confirmed: r.verdict === "clear",
        words: r.verdict === "failed" ? "" : r.why };
    },
  }, () => at, async (x) => {
    state.talks[i] = x;
    await save();
  });
  if (next.state !== "confirmed") {
    const who = marketingTalkWaits(next)[0]!;
    throw new Error(`talk ${t.id} is not confirmed: ${who} has not accepted `
      + `the ruling: ${next.turns!.filter((x) => x.by === who).at(-1)?.text}`);
  }
}

/** Held: the claims gate does not pass it, or the manager ruled it
 * held. A ruling never lifts the claims gate. */
export const talkHeld = (t: MarketingTalk | undefined, r: Read,
  shown: readonly string[]) =>
  !r.readings.find((x) => x.criterion === GATE.key)?.clear
  || (t?.ruler !== undefined && !shown.includes(t.id));

/** The writer's ads, each point of the reader talked out; a run lost on
 * the way is taken up from what was kept. */
export async function talkedAds(o: AdsTalkRun,
  make: () => Promise<AdsCreative[]>): Promise<AdsTalks> {
  const kept = await o.env.records.get<AdsTalks>(ADS_TALKS, o.key);
  const state = kept ?? { creatives: await make(), talks: [], shown: [] };
  const save = () => o.env.records.put(ADS_TALKS, o.key, state);
  await save();
  for (let n = 0; n < state.creatives.length; n++) {
    const c = state.creatives[n]!;
    const id = `${o.order}/ad/${c.id}`.slice(-120);
    let i = state.talks.findIndex((t) => t.id === id);
    if (i < 0) {
      const r = await ownWords(() => readCreative(o.read, c),
        (x) => open(x).length ? openWords(x) : "none", "the reader of the ad");
      if (!open(r).length) continue;
      const talk = marketingTalkOpen({ id, client: o.client,
        channel: "ad-reading", opener: READER, to: WRITER,
        jobNumber: o.order, question: cut(openWords(r)) }, o.now());
      i = state.talks.push(marketingTalkEvent(talk, READER,
        cut(points(r)), o.now())) - 1;
      await save();
    }
    await settle(o, state, i, n, save);
  }
  return state;
}
