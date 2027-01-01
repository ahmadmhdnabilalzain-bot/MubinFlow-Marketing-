// A side that asks a new question at every ruling is answered without end
// (LEDGER 5dg), neither in one long run nor on a flat clock: after three
// rulings the next waits 10 minutes, then an hour, then six hours at a
// time. Forty days of the clock, with stand-in seats.
import { pointedSeats }
  from "../../../../tools/lib/points-testkit.mjs";
import { describe, expect, it } from "vitest";
import {
  marketingTalkEnded, marketingTalkForced, marketingTalkMemory,
  marketingTalkOpen, marketingTalkUp,
} from "../../src/marketing";
import { marketingTalkWake, marketingTalkWakeAt }
  from "../../src/marketing/talk-wake";

const T0 = "2026-12-01T09:00:00.000Z";
const DAY = 864e5;

describe("a talk whose side always asks something new", () => {
  it("is answered on a widening clock for forty days", async () => {
    let asked = 0, rulings = 0;
    let t = marketingTalkForced(marketingTalkOpen({ id: "t1",
      client: "acme", channel: "consult", opener: "quality-reviewer",
      to: "generation-specialist", question: "Cold." }, T0));
    const seats = pointedSeats({
      rule: async () => (rulings += 1, "Keep it."),
      have: async (who: string) => who === "generation-specialist"
        ? { confirmed: false, words: `Question ${asked += 1}?` }
        : { confirmed: true, words: "Kept." } });
    const run = async (at: string) => {
      t = marketingTalkEnded(await marketingTalkUp(t, seats, () => at,
        marketingTalkMemory().put), at);
    };
    await run(T0);
    expect(rulings).toBe(3);
    const perDay = Array<number>(40).fill(0);
    const gaps: number[] = [];
    for (let last = Date.parse(T0); ;) {
      const at = marketingTalkWakeAt(t)!;
      expect(at).toBeDefined();
      const day = Math.floor((Date.parse(at) - Date.parse(T0)) / DAY);
      if (day >= 40 || gaps.length > 200) break;
      gaps.push((Date.parse(at) - last) / 60_000);
      last = Date.parse(at);
      perDay[day]! += 1;
      t = marketingTalkWake(t, at).talk;
      await run(at);
    }
    expect(gaps.slice(0, 4)).toEqual([10, 50, 300, 360]);
    expect(perDay[39]).toBe(4);
    expect(rulings).toBe(3 + gaps.length);
    expect(gaps.length).toBe(161);
  }, 300_000);
});
