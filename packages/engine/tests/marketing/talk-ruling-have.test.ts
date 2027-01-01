// After a ruling each side says for itself whether it confirms; and a
// talk may open with what the code states happened, which is no speech.
import { pointedSeats }
  from "../../../../tools/lib/points-testkit.mjs";
import { MARKETING_TALK_RULING_ASKS } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import {
  marketingTalkDue, marketingTalkForced, marketingTalkHeld,
  marketingTalkMemory, marketingTalkOpen,
  marketingTalkUp, marketingTalkWaits, type MarketingTalkSeats,
  marketingTalkAsk, marketingTalkRetry, marketingTalkSilenced,
  type MarketingTalk, marketingTalkBookkeeping, marketingTalkEvent,
  marketingTalkUnheard,
} from "../../src/marketing";
import { passes } from "./talk-pass-kit";

const AT = "2026-12-26T09:00:00.000Z";
const start = { id: "t1", client: "acme", channel: "consult" as const,
  opener: "quality-reviewer", to: "generation-specialist" };
const ask = () => marketingTalkForced(marketingTalkOpen(
  { ...start, question: "The light is cold." }, AT));
const up = (have: MarketingTalkSeats["have"]) => marketingTalkUp(ask(),
  pointedSeats({ rule: async () => "Keep it.", have }), () => AT,
  marketingTalkMemory().put);

describe("a side after the ruling", () => {
  it("keeps a no as a turn and goes on waiting for that side", async () => {
    const t = await up(async (who) => who === start.to
      ? { confirmed: false, words: "It is still cold." }
      : { confirmed: true, words: "Kept as ruled." });
    expect(t.state).not.toBe("confirmed");
    expect(marketingTalkWaits(t)).toEqual([start.to]);
    expect(t.turns.at(-1)).not.toMatchObject({ kind: "confirm" });
    expect(t.turns.filter((x) => x.by === start.to).at(-1))
      .toMatchObject({ kind: "again", text: "It is still cold." });
  });
  /** A side that never says a word: `asked` counts every call. */
  const silent = () => {
    const clock = passes(AT), shelf = { t: ask(), asked: 0, clock };
    const run = async () => { shelf.t = await marketingTalkUp(shelf.t,
      pointedSeats({ rule: async () => "Keep it.", have: async (who) => {
        if (who !== start.to) return { confirmed: true, words: "Kept." };
        shelf.asked += 1;
        return { confirmed: true, words: "  " };
      } }), clock.now, (x) => { shelf.t = x; }); clock.next(); };
    return { shelf, run };
  };
  it("asks a silent side three times over ten runs, then holds", async () => {
    const { shelf, run } = silent();
    for (let n = 0; n < 10; n += 1) await run();
    expect(shelf.asked).toBe(3);
    expect(marketingTalkWaits(shelf.t)).toEqual([start.to]);
    expect(marketingTalkSilenced(shelf.t)).toEqual([start.to]);
    expect(shelf.t.turns.filter((x) => x.by === start.to)
      .map((x) => x.kind)).toEqual(["event", "event", "event"]);
  });
  it("asks again after a person's try again, three times", async () => {
    const { shelf, run } = silent();
    for (let n = 0; n < 3; n += 1) await run();
    expect(shelf.asked).toBe(3);
    shelf.t = marketingTalkRetry(shelf.t, shelf.clock.now());
    expect(marketingTalkSilenced(shelf.t)).toEqual([]);
    for (let n = 0; n < 4; n += 1) await run();
    expect(shelf.asked).toBe(6);
  });
  it("counts a maker silent on a ruling it must act on", async () => {
    let t: MarketingTalk = { ...ask(), state: "confirmed", stands: false };
    let asked = 0;
    const clock = passes(AT);
    for (let n = 0; n < 10; n += 1) {
      const a = await marketingTalkAsk(t, start.to, async () => {
        if (++asked > 20) throw new Error("never counted");
        return "";
      }, (x) => x !== "", clock.now, async (x) => { t = x; });
      expect(a.got).toBeNull();
      clock.next();
    }
    expect(asked).toBe(3);
  });
  it("marks its own notes apart from a fact of the matter", () => {
    const t = marketingTalkRetry(marketingTalkUnheard(marketingTalkEvent(
      ask(), start.to, "the piece was made", AT), start.to, AT), AT);
    expect(t.turns!.filter((x) => x.kind === "event")
      .map(marketingTalkBookkeeping)).toEqual([false, true, true]);
  });
  it("buys a ruling with no flag twice over ten runs", async () => {
    let t = ask(), asked = 0;
    const clock = passes(AT);
    const run = () => marketingTalkUp(t, pointedSeats({ rule: async () => {
      asked += 1;
      return { words: "Warm it." } as never;
    }, have: async () => ({ confirmed: true, words: "Kept." }) }),
    clock.now, (x) => { t = x; }).finally(clock.next);
    // one asking a pass: the first run holds nothing for a person yet
    await expect(run()).rejects.toThrow("");
    for (let n = 1; n < 10; n += 1) {
      await expect(run()).rejects.toThrow("stands or not");
    }
    expect(asked).toBe(MARKETING_TALK_RULING_ASKS);
    expect(asked).toBe(2);
    t = marketingTalkRetry(t, clock.now());
    await expect(run()).rejects.toThrow("");
    await expect(run()).rejects.toThrow("stands or not");
    expect(asked).toBe(4);
  });
  it("counts a ruler that says nothing the same way", async () => {
    let t = ask(), asked = 0;
    const clock = passes(AT);
    const run = () => marketingTalkUp(t, pointedSeats({ rule: async () => {
      asked += 1;
      return " ";
    }, have: async () => ({ confirmed: true, words: "Kept." }) }),
    clock.now, (x) => { t = x; }).finally(clock.next);
    for (let n = 0; n < 10; n += 1) {
      await expect(run()).rejects.toThrow("gave no words");
    }
    expect(asked).toBe(3);
  });
});

describe("a no opens a round", () => {
  /** A talk whose answerer refuses the first `noes` rulings; counts
   * every seat call. */
  const rig = (noes: number) => {
    const calls = { rule: 0, have: 0 };
    let t = ask();
    const run = async () => { t = await marketingTalkUp(t, pointedSeats({
      rule: async () => `Ruling ${calls.rule += 1}.`,
      have: async (who) => {
        calls.have += 1;
        return who === start.to && calls.rule <= noes
          ? { confirmed: false, words: "Still cold." }
          : { confirmed: true, words: "Kept." };
      } }), () => AT, (x) => { t = x; }); return t; };
    return { calls, run };
  };
  it("has the manager answer the no, then asks on the new ruling",
    async () => {
      const { calls, run } = rig(1);
      const t = await run();
      expect(t.state).toBe("confirmed");
      // a ruling with other words is confirmed by both sides (rule a)
      expect(t.turns.map((x) => x.kind).slice(1)).toEqual(["ruling",
        "confirm", "again", "ruling", "confirm", "confirm"]);
      expect(calls).toEqual({ rule: 2, have: 4 });
    });
  it("rests on the same question, once it is answered", async () => {
    const { calls, run } = rig(99);
    expect((await run()).state).not.toBe("confirmed");
    const spent = { ...calls };
    expect(spent.rule).toBe(2);
    for (let n = 0; n < 10; n += 1) await run();
    expect(calls).toEqual(spent);
  });
  it("answers new questions, then rests after three rounds", async () => {
    let t = ask(), rules = 0, asked = 0;
    const run = async () => { t = await marketingTalkUp(t, pointedSeats({
      rule: async () => `Ruling ${rules += 1}.`,
      have: async (who) => who === start.to
        ? { confirmed: false, words: `Question ${asked += 1}?` }
        : { confirmed: true, words: "Kept." },
    }), () => AT, (x) => { t = x; }); };
    for (let n = 0; n < 10; n += 1) await run();
    expect(t.state).not.toBe("confirmed");
    expect(rules).toBe(3);
  });
  it("answers a no left by a stopped run before asking again", async () => {
    let t = ask(), stop = true;
    const seats: MarketingTalkSeats = pointedSeats({ rule: async () => {
      if (stop && t.turns.some((x) => x.kind === "again")) {
        throw new Error("lost");
      }
      return "Keep it.";
    }, have: async () => ({ confirmed: false, words: "No." }) });
    await expect(marketingTalkUp(t, seats, () => AT, (x) => { t = x; }))
      .rejects.toThrow("lost");
    stop = false;
    let asked = 0;
    await marketingTalkUp(t, pointedSeats({ rule: async () => "Say it warmer.",
      have: async () => { asked += 1;
        return { confirmed: true, words: "Kept." }; } }),
    // the failed call of the manager waits its ten minutes
    () => "2026-12-26T09:10:00.000Z", (x) => { t = x; });
    expect(t.state).toBe("confirmed");
    expect(asked).toBe(2);
  });
});

describe("a talk opened by an event", () => {
  const fact = "Attempt 1 was made.";
  it("waits for the answerer, with no agent's sentence", () => {
    const t = marketingTalkOpen(
      { ...start, question: fact, event: "answerer" }, AT);
    expect(t.turns).toEqual([{ by: start.to, kind: "event", text: fact,
      at: AT }]);
    expect(marketingTalkWaits(t)).toEqual([start.to]);
  });
  it("waits for the opener where the matter already stands", () => {
    const t = marketingTalkOpen(
      { ...start, question: fact, event: "opener" }, AT);
    expect(t.state).toBe("answered");
    expect(t.turns).toHaveLength(1);
    expect(marketingTalkWaits(t)).toEqual([start.opener]);
  });
});

describe("whether the work stands, through the ruling in the app", () => {
  const yes = async () => ({ confirmed: true, words: "Understood." });
  const ruled = (say: unknown[]) => marketingTalkUp(ask(),
    pointedSeats({ rule: async () => say.shift() as never, have: yes }),
    () => AT,
    marketingTalkMemory().put);

  it("lets the work go where it stands", async () => {
    const t = await ruled([{ stands: true, words: "Keep it." }]);
    expect(t.stands).toBe(true);
    expect(marketingTalkHeld([t])).toBeNull();
  });
  it("holds confirmed work that does not stand", async () => {
    const t = await ruled([{ stands: false, words: "Warm it." }]);
    expect(t).toMatchObject({ state: "confirmed", stands: false,
      answer: "Warm it." });
    expect(marketingTalkDue(t)).toBe(true);
    expect(marketingTalkHeld([t])).toContain("t1");
  });
  it("asks again for a ruling with no flag, twice in all", async () => {
    const bare = { words: "Warm it." };
    // two passes, one asking each
    const twice = async (say: unknown[]) => {
      let t = ask();
      const clock = passes(AT), seats = pointedSeats({
        rule: async () => say.shift() as never, have: yes });
      await expect(marketingTalkUp(t, seats, clock.now,
        (x) => { t = x; })).rejects.toThrow("");
      clock.next();
      return marketingTalkUp(t, seats, clock.now, (x) => { t = x; });
    };
    const t = await twice([bare, { stands: false, words: "Warm it." }]);
    expect(t.stands).toBe(false);
    await expect(twice([bare, bare])).rejects.toThrow("stands or not");
  });
});
