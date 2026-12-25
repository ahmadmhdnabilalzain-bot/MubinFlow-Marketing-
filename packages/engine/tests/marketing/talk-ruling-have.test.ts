// After a ruling each side says for itself whether it confirms; and a
// talk may open with what the code states happened, which is no speech.
import { describe, expect, it } from "vitest";
import {
  marketingTalkForced, marketingTalkMemory, marketingTalkOpen,
  marketingTalkUp, marketingTalkWaits, type MarketingTalkSeats,
} from "../../src/marketing";

const AT = "2026-12-26T09:00:00.000Z";
const start = { id: "t1", client: "acme", channel: "consult" as const,
  opener: "quality-reviewer", to: "generation-specialist" };
const ask = () => marketingTalkForced(marketingTalkOpen(
  { ...start, question: "The light is cold." }, AT));
const up = (have: MarketingTalkSeats["have"]) => marketingTalkUp(ask(),
  { rule: async () => "Keep it.", have }, () => AT,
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
  it("files nothing for a side with no words, asked twice", async () => {
    let asked = 0;
    const t = await up(async (who) => {
      if (who !== start.to) return { confirmed: true, words: "Kept." };
      asked += 1;
      return { confirmed: true, words: "  " };
    });
    expect(asked).toBe(2);
    expect(marketingTalkWaits(t)).toEqual([start.to]);
    expect(t.turns.filter((x) => x.by === start.to)).toEqual([]);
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
