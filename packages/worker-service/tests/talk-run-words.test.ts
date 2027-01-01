// A talk of the service moves only on a seat's own words: none are filled
// in, a "no" after the ruling closes nothing, and a run lost on the way
// is taken up where it stood.
import { describe, expect, it } from "vitest";
import type { MarketingTalk } from "@payroll/engine/marketing";
import { runTalk, type TalkSeats } from "../src/talk-run";
import { pointedSeats }
  from "../../../tools/lib/points-testkit.mjs";
import { passClock } from "./pass-clock-kit";

const AT = "2026-12-25T00:00:00Z";
const START = { id: "o/1", client: "c1", channel: "search-change-set" as
  const, opener: "quality-reviewer", to: "seo-specialist",
  question: "Mend the title." };

/** Never settled, so every talk goes to the ruling. */
function seats(more: Partial<TalkSeats> = {}) {
  const asked: string[] = [];
  const s: TalkSeats = {
    read: async () => ({ settled: false, words: "Still wrong." }),
    again: async () => "I changed it.",
    rule: async () => { asked.push("rule"); return "It stays out."; },
    seen: () => ({ brief: "b", client: "c", work: "w" }),
    have: async (who) => { asked.push(who);
      return { confirmed: true, words: `${who} has it.` }; },
    ...more };
  return { s: pointedSeats(s), asked };
}
const run = (talks: MarketingTalk[], s: TalkSeats, start = START,
  now = () => AT) => runTalk(talks, start, s, now);
const texts = (t: MarketingTalk) => t.turns!.map((x) => x.text);

describe("no word of a talk is filled in", () => {
  for (const part of ["again", "rule"] as const) {
    it(`asks again, then leaves it, when ${part} says nothing`, async () => {
      const talks: MarketingTalk[] = [];
      let n = 0;
      const quiet = seats({ [part]: async () => { n += 1; return "  "; } });
      // one asking a pass: at 0, 10 and 60 minutes
      const clock = passClock(AT);
      for (let i = 0; i < 3; i += 1) {
        await expect(run(talks, quiet.s, START, clock.now)).rejects
          .toThrow(/gave no words/);
        clock.next();
      }
      expect(n).toBe(3);
      expect(texts(talks[0]!)).not.toContain("(no words)");
      expect(talks[0]!.state).not.toBe("confirmed");
    });
  }
  it("does not take a verdict or a receipt with no words", async () => {
    for (const more of [{ read: async () => ({ settled: true, words: "" }) },
      { have: async () => ({ confirmed: true, words: " " }) }]) {
      const talks: MarketingTalk[] = [];
      await expect(run(talks, seats(more).s)).rejects
        .toThrow(/gave no words/);
      expect(talks[0]!.turns!.filter((t) => t.kind === "confirm"))
        .toEqual([]);
    }
  });
  it("asks a silent seat three times over ten runs", async () => {
    const talks: MarketingTalk[] = [];
    let n = 0;
    const quiet = seats({ again: async () => { n += 1; return " "; } });
    const clock = passClock(AT);
    for (let i = 0; i < 10; i += 1) {
      await expect(run(talks, quiet.s, START, clock.now)).rejects
        .toThrow(/gave no words/);
      clock.next();
    }
    expect(n).toBe(3);
  });
  it("opens nothing on an empty question", async () => {
    const talks: MarketingTalk[] = [];
    await expect(run(talks, seats().s, { ...START, question: " " }))
      .rejects.toThrow(/no words of its own/);
    expect(talks).toEqual([]);
  });
});

describe("after a ruling", () => {
  it("answers a no once, then the same one calls no one", async () => {
    const talks: MarketingTalk[] = [];
    const no = seats({ have: async () => ({ confirmed: false,
      words: "I cannot do that." }) });
    await expect(run(talks, no.s)).rejects
      .toThrow(/has not confirmed.*I cannot do that/);
    expect(talks[0]!.turns!.filter((t) => t.kind === "confirm")).toEqual([]);
    // the ruling, and the answer to the one question
    expect(no.asked.filter((x) => x === "rule")).toHaveLength(2);
    const yes = seats();
    for (let n = 0; n < 10; n += 1) {
      await expect(run(talks, yes.s)).rejects.toThrow(/I cannot do that/);
    }
    expect(yes.asked).toEqual([]);
  });
  it("asks only who has not answered, after a run that stopped",
    async () => {
      const talks: MarketingTalk[] = [];
      let n = 0;
      await expect(run(talks, seats({ have: async (who) => {
        if ((n += 1) === 2) throw new Error("the run stopped");
        return { confirmed: true, words: `${who} has it.` };
      } }).s)).rejects.toThrow("stopped");
      const next = seats();
      // the call that broke waits its ten minutes
      expect((await run(talks, next.s, START,
        () => "2026-12-25T00:10:00Z")).state).toBe("confirmed");
      expect(next.asked).toHaveLength(1);
    });
});

describe("a \"stands\" given after \"does not stand\"", () => {
  it.each([[false, false], [true, true]])(
    "is put to the manager as a take-back (%s)", async (back, stands) => {
      let rulings = 0, noes = 0;
      const asked: string[] = [];
      const talks: MarketingTalk[] = [];
      const x = seats({
        rule: async () => ({ stands: (rulings += 1) > 1,
          words: rulings > 1 ? "It stands." : "Cut it." }),
        have: async (who) => who === START.to && (noes += 1) === 1
          ? { confirmed: false, words: "Which line?" }
          : { confirmed: true, words: `${who} has it.` },
        takeBack: async (_t, q) => { asked.push(q);
          return `{"takeBack": ${back}, "words": "Said."}`; } });
      const t = await run(talks, x.s);
      expect(asked).toHaveLength(1);
      expect(asked[0]).toContain("Cut it.");
      expect(t).toMatchObject({ state: "confirmed", stands });
    });
});
