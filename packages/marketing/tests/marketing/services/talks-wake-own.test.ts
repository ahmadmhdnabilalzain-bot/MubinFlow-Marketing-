// The channels that have a timer of their own: the same clock wakes their
// silent talk, and that step asks the silent seat once.
import { describe, expect, it } from "vitest";
import {
  marketingTalkOpen, marketingTalkUnheard, marketingTalkWakeAt,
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
    // the gate's own step takes a stuck talk up to the manager: one wake
    // there is a ruling and each side's word on it, not one asking
    it("is taken up at its slot, not before, and ends confirmed",
      async () => {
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
        await marketingGateTalksTakeUp(store, CLIENT, seats, LATER);
        expect(called).toEqual(["ruler", "arabic-editor", "copywriter"]);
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
});
