// After a ruling each side says for itself whether it confirms; and a
// talk may open with what the code states happened, which is no speech.
import { describe, expect, it } from "vitest";
import {
  marketingTalkDue, marketingTalkForced, marketingTalkHeld,
  marketingTalkMemory, marketingTalkOpen,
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

describe("whether the work stands, through the ruling in the app", () => {
  const yes = async () => ({ confirmed: true, words: "Understood." });
  const ruled = (say: unknown[]) => marketingTalkUp(ask(),
    { rule: async () => say.shift() as never, have: yes }, () => AT,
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
  it("asks once more for a ruling with no flag, then stops", async () => {
    const bare = { words: "Warm it." };
    const t = await ruled([bare, { stands: false, words: "Warm it." }]);
    expect(t.stands).toBe(false);
    await expect(ruled([bare, bare])).rejects.toThrow("stands or not");
  });
});
