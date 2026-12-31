// No limit ends a talk (LEDGER 5dg, 5dp, 5ds): every question on a ruling
// is owed an answer. Three are answered at once; from then on the next is
// answered at the silence rule's coming back. Nobody presses anything.
import { describe, expect, it } from "vitest";
import {
  marketingTalkForced, marketingTalkMemory, marketingTalkOpen,
  marketingTalkUp, marketingTalkWake, marketingTalkWakeAt,
  marketingTalkNeedsPerson, type MarketingTalk,
} from "../../src/marketing";
import { pointedSeats }
  from "../../../../tools/lib/points-testkit.mjs";

const AT = "2026-12-26T09:00:00.000Z";
const later = (hours: number) => new Date(Date.parse(AT)
  + hours * 3_600_000).toISOString();
const start = { id: "t1", client: "acme", channel: "consult" as const,
  opener: "quality-reviewer", to: "generation-specialist" };

/** A side that asks `questions` times, then confirms. */
function rig(questions: number) {
  const calls = { rule: 0, have: 0 };
  let asked = 0;
  let t: MarketingTalk = marketingTalkForced(marketingTalkOpen(
    { ...start, question: "The light is cold." }, AT));
  const run = async (at: string) => {
    t = await marketingTalkUp(t, pointedSeats({
      rule: async () => `Ruling ${calls.rule += 1}: warm the key light.`,
      have: async (who) => {
        calls.have += 1;
        if (who !== start.to || asked >= questions) {
          return { confirmed: true, words: "Kept." };
        }
        return { confirmed: false, words: `Question ${asked += 1}?` };
      },
    }), () => at, marketingTalkMemory().put);
    return t;
  };
  /** The sweep: wakes a talk that is due, then runs it. */
  const sweep = async (at: string) => {
    const due = marketingTalkWakeAt(t);
    if (due === undefined || due > at) return t;
    t = marketingTalkWake(t, at).talk;
    return run(at);
  };
  return { calls, run, sweep, talk: () => t };
}

describe("no count of rounds ends a talk", () => {
  it("answers the fifth question next day, then confirms", async () => {
    const r = rig(5);
    await r.run(AT);
    expect(r.calls.rule).toBe(3);
    expect(r.talk().state).not.toBe("confirmed");
    expect(marketingTalkNeedsPerson(r.talk())).toBe(false);
    // the same hour nothing more is bought
    const spent = { ...r.calls };
    await r.run(AT);
    await r.sweep(AT);
    expect(r.calls).toEqual(spent);
    await r.sweep(later(1));
    expect(r.calls.rule).toBe(4);
    await r.sweep(later(24));
    expect(r.calls.rule).toBeGreaterThanOrEqual(5);
    await r.sweep(later(48));
    expect(r.calls.rule).toBe(6);
    expect(r.talk().state).toBe("confirmed");
    expect(r.talk().turns.filter((x) => x.kind === "again")).toHaveLength(5);
  });
  it("asks nobody between two comings back", async () => {
    const r = rig(99);
    await r.run(AT);
    await r.sweep(later(1));
    const spent = { ...r.calls };
    for (let n = 0; n < 10; n += 1) await r.sweep(later(1));
    expect(r.calls).toEqual(spent);
  });
});
