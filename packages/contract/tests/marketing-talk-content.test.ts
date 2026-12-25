import { describe, expect, it } from "vitest";
import list from "../../../org/talk-content.json";
import { marketingAskOf, marketingFullAsk, marketingHoles, marketingShapeOf }
  from "../src/marketing-talk-content";

const full = { piece: "p", why: "w", facts: "f", keep: "k", done: "d",
  sides: "s", changes: "None: it stands", decision: "x", reason: "r",
  each: "e", falls: "None: nothing" };

describe("a message holds its points", () => {
  it("asks every point of every kind, from the one list", () => {
    const kinds = Object.entries(list.kinds);
    expect(kinds.map(([kind]) => kind)).toEqual(
      expect.arrayContaining(["change", "decision", "approval"]));
    expect(list.every.length).toBeGreaterThan(0);
    expect(kinds.flatMap(([, k]) => k.points).length).toBeGreaterThan(0);
    for (const [kind, k] of kinds) {
      const ask = marketingAskOf(kind);
      const each = "each" in k ? k.each.points : [];
      for (const p of [...list.every, ...k.points, ...each]) {
        expect(ask).toContain(`- ${p.id}: ${p.holds}`);
      }
    }
  });
  it("forces the same points as fields", () => {
    const shape = marketingShapeOf("decision");
    expect(shape.required).toEqual(Object.keys(full));
    expect(shape.additionalProperties).toBe(false);
    expect(marketingShapeOf("change").required).toContain("changes");
  });
  it("names each hole, and passes a whole message", () => {
    expect(marketingHoles("decision", full)).toEqual([]);
    const holes = marketingHoles("decision", { ...full, falls: "none" });
    expect(holes).toHaveLength(1);
    expect(holes[0]).toContain("what falls away");
    expect(marketingHoles("change", { ...full, changes: [] }).at(-1))
      .toContain("one by one");
  });
  it("holds each change of a decision to its five points", () => {
    const holes = marketingHoles("decision",
      { ...full, changes: [{ where: "w" }] });
    expect(holes).toHaveLength(4);
    expect(holes[0]).toContain("(entry 1)");
  });
  it("asks until whole, and after three gives no message", async () => {
    const seen: string[] = [];
    const got = await marketingFullAsk(async (t) => { seen.push(t);
      return seen.length < 2 ? "{}" : JSON.stringify(full); },
    "decision", "Rule.");
    expect(got.message).toEqual(full);
    expect(seen[1]).toContain("Sent back.");
    const never = await marketingFullAsk(async () => "no", "decision", "x");
    expect([never.message, never.holes.length]).toEqual([undefined, 11]);
  });
  it("refuses a kind the list does not have", () => {
    expect(() => marketingAskOf("memo")).toThrow(/memo/);
  });
});
