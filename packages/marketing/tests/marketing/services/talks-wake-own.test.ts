// The channels that have a timer of their own: the same clock wakes their
// silent talk, and that step asks the silent seat once.
import { pointedSeats }
  from "../../../../../tools/lib/points-testkit.mjs";
import { describe, expect, it } from "vitest";
import {
  marketingTalkOpen, marketingTalkRuler, marketingTalkUnheard,
  marketingTalkNeedsPerson, marketingTalkWakeAt,
  type MarketingTalk, type MarketingTalkSeats,
} from "@payroll/engine/marketing";
import { marketingGateTalksTakeUp } from
  "../../../src/marketing/services/talks-gate-take-up";
import { marketingTeamTalkRun }
  from "./pointed-host";
import { CLIENT, m2aRig } from "./m2a-kit";
import { rowOpens } from "./talk-row-kit";

const AT = "2026-12-06T09:00:00.000Z";
const LATER = "2026-12-06T09:11:00.000Z";

async function world(channel: MarketingTalk["channel"]) {
  const r = await m2aRig(), store = r.ports.store;
  let t = marketingTalkOpen({ id: "talk-1", client: CLIENT, n: 1,
    channel, opener: "arabic-editor", to: "copywriter",
    askerTask: "a1", consultTask: "c1", question: "Which line?" }, AT);
  while (!marketingTalkNeedsPerson(t)) t = marketingTalkUnheard(t, t.to, AT);
  expect(await store.create(CLIENT, "consult", t))
    .toMatchObject({ ok: true });
  return store;
}

describe.each(["reader-panel"] as const)("%s",
  (channel) => {
    const gate = (called: string[]): MarketingTalkSeats => (pointedSeats({
      rule: async () => { called.push("ruler");
        return { stands: true, words: "Show it." }; },
      have: async (who) => { called.push(`have ${who}`);
        return { confirmed: true, words: "Taken." }; },
      word: async (who) => { called.push(`word ${who}`);
        return { confirmed: true, words: "Line one reads best." }; } }));
    const state = async (store: Awaited<ReturnType<typeof world>>) => {
      const l = await store.list(CLIENT, "consult");
      return l.ok ? l.records[0]!.record.state : "";
    };

    it("asks the silent writer first, then the reader, no manager",
      async () => {
        const store = await world(channel);
        const called: string[] = [];
        const run = (at: string) => marketingGateTalksTakeUp(store, CLIENT,
          gate(called), at);
        await run(AT);
        // held by silence: the 30 minute sweep does not reach past it
        expect(called).toEqual([]);
        await run(LATER);
        expect(called).toEqual(["word copywriter"]);
        // the reader has something new: asked at the very next sweep
        await run(LATER);
        expect(called).toEqual(["word copywriter", "word arabic-editor"]);
        expect(await state(store)).toBe("confirmed");
      });

    // a disagreement is another matter: the ruling and both sides' word
    // on it are each the next step, so they go in one pass
    it("takes a disagreement to the manager in one go", async () => {
      const r = await m2aRig(), store = r.ports.store;
      const open = marketingTalkOpen({ id: "talk-1", client: CLIENT, n: 1,
        channel, opener: "arabic-editor", to: "copywriter",
        askerTask: "a1", consultTask: "c1", question: "Which line?" }, AT);
      await store.create(CLIENT, "consult", open);
      const called: string[] = [];
      // a new question is due at once
      await marketingGateTalksTakeUp(store, CLIENT, gate(called), LATER);
      expect(called).toEqual(["ruler", "have arabic-editor",
        "have copywriter"]);
      expect(await state(store)).toBe("confirmed");
    });
  });

describe("team-queue", () => {
  it("asks the silent seat once at its slot, not before", async () => {
    const store = await world("team-queue");
    const called: string[] = [];
    const seats = {
      decide: async (_t: unknown, who: string) => {
        called.push(who);
        return null;
      },
      confirm: async (_t: unknown, who: string) => {
        called.push(who);
        return null;
      } };
    await marketingTeamTalkRun(store, CLIENT, seats, AT);
    expect(called).toEqual([]);
    await marketingTeamTalkRun(store, CLIENT, seats, LATER);
    await marketingTeamTalkRun(store, CLIENT, seats, LATER);
    expect(called).toEqual(["copywriter"]);
  });
  it("asks only a silent manager, once a wake", async () => {
    const r = await m2aRig(), store = r.ports.store;
    let t = marketingTalkOpen({ id: "talk-1", client: CLIENT, n: 1,
      channel: "team-queue", opener: "arabic-editor", to: "copywriter",
      askerTask: "a1", consultTask: "c1", question: "Which?" }, AT);
    const boss = marketingTalkRuler(t.asker, t.to);
    t = { ...t, ruler: boss };
    while (!marketingTalkNeedsPerson(t)) t = marketingTalkUnheard(t, boss, AT);
    await store.create(CLIENT, "consult", t);
    const called: string[] = [];
    const say = (who: string) => { called.push(who); };
    await marketingTeamTalkRun(store, CLIENT, {
      decide: async (_t, who) => { say(who);
        return { words: "Show it.", stands: true }; },
      confirm: async (_t, who) => { say(who);
        return { settled: true, words: "Taken." }; } }, LATER);
    expect(called).toEqual([boss]);
  });
  it("marks a mute seat itself, then wakes it: nothing by hand",
    async () => {
      const r = await m2aRig(), store = r.ports.store;
      await store.create(CLIENT, "consult", marketingTalkOpen({
        id: "talk-1", client: CLIENT, n: 1, channel: "team-queue",
        opener: "arabic-editor", to: "copywriter", askerTask: "a1",
        consultTask: "c1", question: "Which?" }, AT));
      const called: string[] = [];
      let mute = true;
      const seats = {
        decide: async (_t: unknown, who: string) => { called.push(who);
          return mute ? null : { words: "The first line." }; },
        confirm: async (_t: unknown, who: string) => { called.push(who);
          return { settled: true, words: "Taken." }; } };
      const talk = async () => {
        const l = await store.list(CLIENT, "consult");
        if (!l.ok) throw new Error(l.message);
        return l.records[0]!.record as MarketingTalk;
      };
      const run = (at: string) =>
        marketingTeamTalkRun(store, CLIENT, seats, at);
      // asked at 0, 10 and 60 minutes, once each time, then held
      for (const at of [AT, AT, "2026-12-06T09:10:00.000Z",
        "2026-12-06T10:00:00.000Z"]) await run(at);
      expect(marketingTalkWakeAt(await talk())).toBeDefined();
      expect(called).toEqual(["copywriter", "copywriter", "copywriter"]);
      mute = false;
      called.length = 0;
      // the fourth call is due 360 minutes after the first
      await run("2026-12-06T14:59:00.000Z");
      expect(called).toEqual([]);
      await run("2026-12-06T15:00:00.000Z");
      expect(called).toEqual(["copywriter"]);
      await run("2026-12-06T15:00:00.000Z");
      expect((await talk()).state).toBe("confirmed");
    });
});

describe.each(["team-queue", "reader-panel"] as const)("%s", (channel) => {
  it("files one row that opens it", async () => {
    const store = await world(channel);
    if (channel === "team-queue") {
      await marketingTeamTalkRun(store, CLIENT, {
        decide: async () => null, confirm: async () => null }, LATER);
    } else {
      await marketingGateTalksTakeUp(store, CLIENT, {
        rule: async () => ({ stands: true, words: "" }),
        have: async () => ({ confirmed: false, words: "" }),
        word: async () => ({ confirmed: false, words: "" }) }, LATER);
    }
    await rowOpens(store, async () => {
      const l = await store.list(CLIENT, "consult");
      return (l.ok ? l.records[0]!.record : undefined) as MarketingTalk;
    }, "2026-12-06T12:00:00.000Z");
  });
});

// the channels with a step of their own go up through the same door
it("a hand-up there places the Operations Manager's task", async () => {
  const r = await m2aRig(), store = r.ports.store;
  let t = marketingTalkOpen({ id: "talk-1", client: CLIENT, n: 1,
    channel: "team-queue", opener: "arabic-editor", to: "copywriter",
    askerTask: "a1", consultTask: "c1", question: "Which?" }, AT);
  t = { ...t, ruler: "account-manager" };
  while (!marketingTalkNeedsPerson(t)) {
    t = marketingTalkUnheard(t, "account-manager", AT);
  }
  await store.create(CLIENT, "consult", t);
  for (let day = 7; day < 14; day += 1) {
    const at = `2026-12-${String(day).padStart(2, "0")}T09:00:00.000Z`;
    await marketingTeamTalkRun(store, CLIENT, {
      decide: async () => null, confirm: async () => null }, at);
  }
  const rows = await store.list(CLIENT, "alarm");
  const told = rows.ok ? rows.records[0]!.record.toldUp ?? [] : [];
  expect(told.length).toBeGreaterThan(0);
  const tasks = await store.list(CLIENT, "task",
    (x) => x.agent === "operations-manager" && x.state === "queued");
  expect(tasks.ok && tasks.records.length).toBe(told.length);
});
