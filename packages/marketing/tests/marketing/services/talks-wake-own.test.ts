// The channels that have a timer of their own: the same clock wakes their
// silent talk, and that step asks the silent seat once.
import { describe, expect, it } from "vitest";
import {
  marketingTalkOpen, marketingTalkRuler, marketingTalkUnheard,
  marketingTalkWakeAt,
  type MarketingTalk, type MarketingTalkSeats,
} from "@payroll/engine/marketing";
import { marketingGateTalksTakeUp } from
  "../../../src/marketing/services/talks-gate-take-up";
import { marketingTeamTalkRun } from
  "../../../src/marketing/services/talks-d";
import { CLIENT, m2aRig } from "./m2a-kit";

const AT = "2026-12-06T09:00:00.000Z";
const LATER = "2026-12-06T09:11:00.000Z";

async function world(channel: MarketingTalk["channel"]) {
  const r = await m2aRig(), store = r.ports.store;
  let t = marketingTalkOpen({ id: "talk-1", client: CLIENT, n: 1,
    channel, opener: "arabic-editor", to: "copywriter",
    askerTask: "a1", consultTask: "c1", question: "Which line?" }, AT);
  while (!marketingTalkWakeAt(t)) t = marketingTalkUnheard(t, t.to, AT);
  expect(await store.create(CLIENT, "consult", t))
    .toMatchObject({ ok: true });
  return store;
}

describe.each(["reader-panel", "arabic-approve"] as const)("%s",
  (channel) => {
    // the gate has no way to ask a writer for words but a new version,
    // so its step takes a stuck talk to the manager: one call a wake
    it("makes one call at its slot, and none before", async () => {
      const store = await world(channel);
      const called: string[] = [];
      const seats: MarketingTalkSeats = {
        rule: async () => { called.push("ruler");
          return { stands: true, words: "Show it." }; },
        have: async (who) => { called.push(who);
          return { confirmed: true, words: "Taken." }; } };
      await marketingGateTalksTakeUp(store, CLIENT, seats, AT);
      expect(called).toEqual([]);
      await marketingGateTalksTakeUp(store, CLIENT, seats, LATER);
      expect(called).toEqual(["ruler"]);
      await marketingGateTalksTakeUp(store, CLIENT, seats, LATER);
      expect(called).toEqual(["ruler"]);
      // later the step goes on from what was kept, to the yes
      await marketingGateTalksTakeUp(store, CLIENT, seats,
        "2026-12-06T10:00:00.000Z");
      const l = await store.list(CLIENT, "consult");
      expect(l.ok && l.records[0]!.record.state).toBe("confirmed");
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
    while (!marketingTalkWakeAt(t)) t = marketingTalkUnheard(t, boss, AT);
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
});
