// Silence by the live path, with no order walking and no mark written by
// hand: a seat that runs and says nothing uses its turns, the product marks
// it silent, the timer comes back to it at its slot with one seat run, and
// its words then close the talk. Real tool host and store; a stand-in in
// place of a model.
import { describe, expect, it } from "vitest";
import {
  marketingTalkNeedsPerson, marketingTalkOpen, marketingTalkRuler,
  marketingTalkWakeAt,
  type MarketingTalk,
} from "@payroll/engine/marketing";
import {
  MARKETING_TALK_TASK_CHANNELS, marketingTalkTaskAsker,
  marketingWakeClient,
} from "../../../src/marketing/services/talks-ask";
import {
  marketingAnswerAlarm,
} from "../../../src/marketing/services/figures-learning";
import {
  marketingTalkHeldSubject,
} from "../../../src/marketing/services/talks-held";
import { CLIENT, DATE, m2aRig, scriptOf } from "./m2a-kit";

const SEAT = "creative-director", ASKER = "copywriter";
const USAGE = { inputTokens: 1, outputTokens: 1, cachedTokens: 0 };
const SIDES = ["answerer", "opener", "manager"] as const;
const CHANNELS = MARKETING_TALK_TASK_CHANNELS
  .filter((c) => !c.startsWith("meeting-"));

async function world(channel: MarketingTalk["channel"],
  side: typeof SIDES[number],
  boss: string = marketingTalkRuler(ASKER, SEAT)) {
  const mute: string = side === "answerer" ? SEAT
    : side === "opener" ? ASKER : boss;
  const seats = { quiet: true, said: [] as string[] };
  const r = await m2aRig({ script: (t) => {
    if (t.artifact !== "consult") return scriptOf(t);
    seats.said.push(t.agent);
    if (seats.quiet && t.agent === mute) {
      return { calls: [], usage: USAGE, actualCost: 1 };
    }
    const rules = t.agent !== ASKER && t.agent !== SEAT;
    const answers = rules || (t.agent === SEAT && !seats.said.slice(0, -1)
      .includes(ASKER) && side !== "manager");
    const call = answers ? { tool: "consult_answer", input: {
      client: CLIENT, consult: "talk-1", answer: channel !== "support"
        ? "The first offer."
        : "The first offer.\nArabic: العرض الأول.",
      ...(rules ? { stands: true } : {}) } }
      : { tool: "talk_close", input: { client: CLIENT, talk: "talk-1",
        settled: true, words: "I write the first offer." } };
    return { calls: [call] as never, usage: USAGE, actualCost: 1 };
  } });
  let now = Date.parse(`${DATE}T08:00:00.000Z`);
  const env = { options: {}, owner: "wake", ports: { ...r.ports,
    clock: { ...r.ports.clock, now: async () => ({ ok: true as const,
      instant: new Date(now).toISOString() }) } },
  deps: { run: r.host.capabilities.run, tools: r.tools, meter: r.meter } };
  const at = new Date(now).toISOString();
  const open = marketingTalkOpen({ id: "talk-1", client: CLIENT, n: 1,
    channel, opener: ASKER, to: SEAT, askerTask: "a1", consultTask: "c1",
    question: "Which offer?" }, at);
  await r.ports.store.create(CLIENT, "consult",
    side === "manager" ? { ...open, ruler: boss } : open);
  // the first asking, by the product's own asker
  await marketingTalkTaskAsker(env)(CLIENT, open,
    side === "manager" ? boss : SEAT);
  const list = async <K extends "consult" | "document" | "alarm">(k: K) => {
    const l = await r.ports.store.list(CLIENT, k);
    if (!l.ok) throw new Error(l.message);
    return l.records.map((x) => x.record);
  };
  return { seats, mute, list, store: r.ports.store,
    talk: async () => (await list("consult"))[0] as MarketingTalk,
    /** A timer pass `min` later; how many seats it ran. */
    pass: async (min: number) => {
      now += min * 60_000;
      const had = seats.said.length;
      const got = await marketingWakeClient(env, CLIENT);
      expect(got?.failed ?? []).toEqual([]);
      return seats.said.length - had;
    } };
}

describe.each(CHANNELS)("%s, live", (channel) => {
  it.each(SIDES)("a silent %s is marked, woken and closes on the yes",
    async (side) => {
      const w = await world(channel, side);
      const before = (await w.list("document")).length;
      let talk = await w.talk();
      for (let n = 0; n < 8 && !marketingTalkWakeAt(talk); n += 1) {
        expect(await w.pass(1)).toBeLessThanOrEqual(1);
        talk = await w.talk();
      }
      expect(marketingTalkWakeAt(talk)).toBeDefined();
      expect(await w.pass(1)).toBe(0);
      w.seats.quiet = false;
      const at = w.seats.said.length;
      expect(await w.pass(15)).toBe(1);
      expect(w.seats.said[at]).toBe(w.mute);
      for (let n = 0; n < 4; n += 1) await w.pass(1);
      expect((await w.talk()).state).toBe("confirmed");
      expect((await w.list("document")).length).toBe(before);
      expect(await w.list("alarm")).toHaveLength(1);
    });
});

// Each held talk has one row, under the talk's own name, and releasing
// that row opens it.
describe.each(CHANNELS)("%s, its row", (channel) => {
  it.each(SIDES)("a silent %s: one row, and its release opens the talk",
    async (side) => {
      const w = await world(channel, side);
      for (let n = 0; n < 8
        && !marketingTalkWakeAt(await w.talk()); n += 1) await w.pass(1);
      await w.pass(15);
      const held = await w.talk();
      expect(marketingTalkNeedsPerson(held)).toBe(true);
      const rows = await w.list("alarm");
      expect(rows.map((a) => a.subject))
        .toEqual([marketingTalkHeldSubject(held)]);
      expect(await marketingAnswerAlarm(w.store, CLIENT, "talk-held",
        rows[0]!.subject, `${DATE}T12:00:00.000Z`, "account-manager",
        { kind: "action", words: "Ask again." })).toEqual({ ok: true });
      expect(marketingTalkNeedsPerson(await w.talk())).toBe(false);
    });
});

it("two long talk names never share one row", () => {
  const long = `panel:${"x".repeat(80)}`;
  const name = (id: string) => marketingTalkHeldSubject(marketingTalkOpen({
    id, client: CLIENT, n: 1, channel: "support", opener: ASKER, to: SEAT,
    question: "Which?" }, `${DATE}T08:00:00.000Z`));
  expect(name(`${long}:editor`)).not.toBe(name(`${long}:gulf`));
  // no name is cut: it holds the whole of the talk's own id
  expect(name(`${long}:editor`)).toContain(`${long}:editor`);
});

describe.each(CHANNELS)("%s, gone up", (channel) => {
  it("keeps one row, and notes on it that Operations was told", async () => {
    // a manager with one above: the top has nowhere to go up to
    const w = await world(channel, "manager", "account-manager");
    for (let n = 0; n < 8
      && !marketingTalkWakeAt(await w.talk()); n += 1) await w.pass(1);
    for (const min of [10, 50, 300]) await w.pass(min);
    expect((await w.list("alarm"))[0]!.toldUp).toBeUndefined();
    await w.pass(360);
    const rows = await w.list("alarm");
    expect(rows.map((a) => [a.owner, a.toldUp?.map((x) =>
      [x.to, x.handUp])])).toEqual([["account-manager",
      [["operations-manager", 1]]]]);
  });
});
