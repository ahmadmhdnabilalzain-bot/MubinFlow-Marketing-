// The talk between the ads' blind reader and their writer (the
// `ad-reading` channel of org/talk-channels.json). What a reader does
// not pass goes back to the writer; the same reader reads the rewrite,
// and only its pass confirms. Three rewrites not passed go up to the
// lowest manager above both, whose ruling both act on. No ad reaches the
// client while its talk is not confirmed.
import { marketingSpoken } from "@payroll/contract";
import { marketingRuling } from "@payroll/contract/ruling";
import {
  marketingSaid, marketingSeenText,
  marketingTalkAgain, marketingTalkAsk, marketingTalkBookkeeping,
  marketingTalkConfirm,
  marketingTalkEvent,
  marketingTalkHanded, marketingTalkOpen, marketingTalkUp,
  marketingTalkSides, marketingTalkWaits, type MarketingSeen,
  type MarketingTalk,
} from "@payroll/engine/marketing";
import { marketingTalkReleased, marketingTalkWoken, marketingJobSeen,
  marketingTalksHeldTold, marketingTalkRowsDone }
  from "@payroll/marketing/marketing";
import {
  GATE, readCreative, type PanelRead, type Read,
} from "./ads-preflight";
import { firstAsk } from "./first-ask";
import type { AdsCreative, AdsPlan } from "./ads-ports";
import type { CreativeMaker } from "./ads-preview";
import type { JobEnv } from "./jobs";

export const ADS_TALKS = "ads-talk";
const READER = "quality-reviewer", WRITER = "copywriter";
/** A turn holds 600; a longer one is told as cut. */
export type AdsTalks = { creatives: AdsCreative[];
  talks: MarketingTalk[];
  /** First readings still unanswered, by talk id. */
  asking?: Record<string, MarketingTalk>;
  /** The rulings the ads are already redone to: talk#number. */
  redone?: string[];
  /** The ads each seat has been shown (core). */
  shown: string[] };
export type AdsTalkRun = { env: Pick<JobEnv, "host" | "records">; key: string;
  client: string; order: string; plan: AdsPlan; write: CreativeMaker;
  read: PanelRead; now: () => string; form: AdsFilled;
  takeBack?: AdsTakeBack | undefined };
/** The manager's raw reply to the take-back question. */
export type AdsTakeBack = (role: string, question: string,
  material: string) => Promise<unknown>;
/** What the client typed in the order's ads form, question by answer. */
export type AdsFilled = (order: string) => Promise<object | undefined>;

/** What the reader did not pass. A reader that failed raised nothing: it
 * is not a point and not a pass. */
const open = (r: Read) => r.readings.filter((x) => !x.clear
  && x.verdict !== "failed");
/** Its own words, as it said them, on the first; "" while any of them
 * came with none. Every point is in the labelled event. */
const openWords = (r: Read) => open(r).some((x) => !x.why.trim()) ? ""
  : open(r)[0]?.why.trim() ?? "";
/** The same, each named by its criterion: what code made of the
 * reading, filed as an event and handed to the writer as its note. */
const points = (r: Read) => open(r)
  .map((x) => `${x.criterion}: ${x.why}`).join("; ");
const noteOf = (t: MarketingTalk) => (t.turns!.filter((x) =>
  x.kind === "event" && x.by === t.asker && !marketingTalkBookkeeping(x))
  .at(-1) ?? t.turns!.at(-1)!).text;
const lost = (r: Read) => r.readings.some((x) => x.verdict === "failed");

function moved(m: ReturnType<typeof marketingTalkAgain>): MarketingTalk {
  if (!m.ok) throw new Error(`the ads talk refused a move: ${m.why}`);
  return m.talk;
}

const whys = (r: Read) => r.readings.map((x) => x.why.trim())
  .filter(Boolean).join("; ");

/** True where the reading says something in the reader's own words. */
const worded = (r: Read) => r.readings.every((x) => x.clear
  || x.why.trim()) && whys(r) !== "";

/** The writer's next version of one ad, its answer in the talk. */
async function rewrite(o: AdsTalkRun, old: AdsCreative, note: string) {
  const made = await o.write(o.client, o.order, o.plan,
    { note, old, from: "reader" });
  const next = made.find((c) => c.id === old.id);
  if (!next) throw new Error(`the writer gave no new ${old.platform} ad`);
  return next;
}

const spoken = (s: string) => marketingSaid(s);
const said = (c: AdsCreative) => spoken([c.text.en, c.text.ar]
  .filter(Boolean).join(" / "));

/** Runs one talk from where it stands to its confirmation. */
async function settle(o: AdsTalkRun, state: AdsTalks, i: number,
  n: number, save: () => Promise<void>) {
  while (state.talks[i]!.state !== "confirmed") {
    let t = state.talks[i]!;
    const at = o.now();
    if (t.ruler !== undefined) await ruled(o, state, i, n, save);
    else if (t.state === "open") {
      const { talk, got: c } = await marketingTalkAsk(t, t.to,
        () => rewrite(o, state.creatives[n]!, noteOf(t)), () => true,
        o.now, async (x) => {
          state.talks[i] = x;
          await save();
        });
      if (c === null) {
        throw new Error(`talk ${t.id} is held: the writer gave no new ad`);
      }
      state.creatives[n] = c;
      state.talks[i] = moved(marketingTalkHanded(talk,
        `the ad was rewritten: ${said(c)}`, at));
    } else {
      const asked = await marketingTalkAsk(t, t.asker, async () => {
        const got = await readCreative(o.read, state.creatives[n]!);
        if (lost(got)) throw new Error("the reader of the ad gave no "
          + "reading: its talk with the writer is not confirmed");
        return got;
      }, worded, o.now, async (x) => {
        state.talks[i] = x;
        await save();
      });
      const r = asked.got;
      if (r === null) {
        throw new Error(`talk ${t.id} is held: the reader of the ad gave `
          + "no words of its own");
      }
      t = asked.talk;
      t = !open(r).length
        ? moved(marketingTalkConfirm(t, t.asker, whys(r), at))
        : marketingTalkEvent(moved(marketingTalkAgain(t, t.asker,
          openWords(r), at)), t.asker, points(r), at);
      state.talks[i] = t;
    }
    await save();
  }
}

/** The manager's ruling, then each side's own word on it, through the
 * engine's reader: a no goes back to the manager, who rules again, and
 * after its rounds the talk holds with no seat called. The ad is redone
 * once to each ruling before either side speaks of it. */
async function ruled(o: AdsTalkRun, state: AdsTalks, i: number,
  n: number, save: () => Promise<void>) {
  const at = o.now(), t = state.talks[i]!;
  const history = (x: MarketingTalk) => x.turns!.map((y) =>
    `${y.by} ${y.kind}: ${y.text}`).join("\n");
  // no answer is no words: the engine counts it and asks no more than it
  // may
  const seat = async (role: string, question: string, material: string) => {
    const r = await o.read({ role, question, material });
    return { clear: r.verdict === "clear",
      words: r.verdict === "failed" ? "" : r.why, points: r.points };
  };
  const next = await marketingTalkUp(t, {
    seen: async () => marketingJobSeen(o.env.host.ports.store, o.client,
      o.order, said(state.creatives[n]!), undefined, await o.form(o.order)),
    rule: marketingRuling(async (x, seen) => {
      const got = await seat("You are the manager above the writer and the "
        + "reader of a paid ad. Your ruling is final.", "May the ad as last "
        + "written be shown to the client? Say clear to show it, stop to "
        + "hold it, and why, in full.",
      `${marketingSeenText(seen!)}\nThe talk:\n${history(x)}`);
      return { stands: got.clear, words: got.words, points: got.points };
    }),
    ...(o.takeBack ? { takeBack: marketingRuling(async (x: MarketingTalk,
      q: string, seen?: MarketingSeen) => o.takeBack!(x.ruler!, q,
      `${marketingSeenText(seen!)}\nThe talk:\n${history(x)}`)) } : {}),
    have: async (who, x) => {
      const ruling = `${x.id}#${x.turns!.filter((y) =>
        y.kind === "ruling").length}`;
      if (!state.redone?.includes(ruling)) {
        state.creatives[n] = await rewrite(o, state.creatives[n]!,
          `the manager ruled: ${x.answer}`);
        (state.redone ??= []).push(ruling);
        await save();
      }
      const got = await seat(who === x.to
        ? "You write paid social ads and answered points on this one."
        : "You read paid social ads and raised points on this one.",
      who === x.to
        ? "The manager has ruled. Say clear if you accept the ruling and "
        + "work by it, stop if not, and in full what you now do."
        : "The manager has ruled. Say clear if you have the ruling and "
        + "accept it, stop if not, and in full what you now accept.",
      `${history(x)}\nthe ad now: ${said(state.creatives[n]!)}`);
      return { confirmed: got.clear, words: got.words, points: got.points };
    },
  }, () => at, async (x) => {
    state.talks[i] = x;
    await save();
  });
  if (next.state !== "confirmed") {
    const who = marketingTalkSides(next)[0]!;
    throw new Error(`talk ${t.id} is not confirmed: ${who} has not accepted `
      + `the ruling: ${next.turns!.filter((x) => x.by === who).at(-1)?.text}`);
  }
}

/** Held: the claims gate does not pass it, or the manager ruled it
 * held. A ruling never lifts the claims gate. */
export const talkHeld = (t: MarketingTalk | undefined, r: Read) =>
  !r.readings.find((x) => x.criterion === GATE.key)?.clear
  || (t?.ruler !== undefined && t.stands !== true);

/** The writer's ads, each point of the reader talked out; a run lost on
 * the way is taken up from what was kept. */
export async function talkedAds(o: AdsTalkRun,
  make: () => Promise<AdsCreative[]>): Promise<AdsTalks> {
  const kept = await o.env.records.get<AdsTalks>(ADS_TALKS, o.key);
  const state = kept
    ?? { creatives: await make(), talks: [], shown: [] };
  const save = () => o.env.records.put(ADS_TALKS, o.key, state);
  await save();
  for (let n = 0; n < state.creatives.length; n++) {
    const c = state.creatives[n]!;
    const id = `${o.order}/ad/${c.id}`.slice(-120);
    let i = state.talks.findIndex((t) => t.id === id);
    if (i < 0) {
      const first = await firstAsk({ store: o.env.host.ports.store,
        client: o.client, order: o.order, id: `${id}/first`.slice(-120),
        channel: "ad-reading", reader: READER, writer: WRITER,
        shelf: "ads", what: "An ad", now: o.now, kept: state.asking?.[id],
        keep: async (t) => {
          const { [id]: _, ...rest } = state.asking ?? {};
          state.asking = t ? { ...rest, [id]: t } : rest;
          await save();
        } }, () => readCreative(o.read, c),
      // every point is read, and in words: a wordless clear is no pass
      (x) => !open(x).length ? x.readings.every((y) =>
        y.verdict !== "failed" && marketingSpoken(y.why))
        : openWords(x) !== "");
      if (!open(first).length) continue;
      const talk = marketingTalkOpen({ id, client: o.client,
        channel: "ad-reading", opener: READER, to: WRITER,
        jobNumber: o.order, question: open(first)[0]!.why }, o.now());
      // the ad itself was handed over: a rewrite of it may be too
      i = state.talks.push({ ...marketingTalkEvent(talk, READER,
        points(first), o.now()), handed: true }) - 1;
      await save();
    }
    state.talks[i] = await marketingTalkReleased(
      o.env.host.ports.store, o.client, state.talks[i]!);
    // a seat that fell silent is asked again at its slot
    state.talks[i] = await marketingTalkWoken(o.env.host.ports.store,
      o.client, state.talks[i]!, o.now());
    await save();
    await settle(o, state, i, n, save).catch(async (e: Error) => {
      await marketingTalksHeldTold(o.env.host.ports.store, o.client,
        [state.talks[i]!], `order ${o.order}, one ad`, o.now(), "ads",
        o.order);
      throw e;
    });
    await marketingTalkRowsDone(o.env.host.ports.store, o.client,
      [state.talks[i]!], o.now());
  }
  return state;
}
