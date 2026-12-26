// One mark of a work, for every talk that asks whether it changed.
import { describe, expect, it } from "vitest";
import { marketingMarkOf } from "../../src/marketing";

const work = { words: "Warm bread daily.", list: ["a", "b"] };

describe("the mark of a work", () => {
  it("is the same through key order and spacing", () => {
    expect(marketingMarkOf({ list: ["a", "b "], words:
      "  Warm   bread daily. " })).toBe(marketingMarkOf(work));
  });
  it("changes with a capital letter", () => {
    expect(marketingMarkOf({ ...work, words: "Warm Bread daily." }))
      .not.toBe(marketingMarkOf(work));
  });
  it("changes with a word, an order of a list or a dropped item", () => {
    for (const other of [{ ...work, words: "Warm bread weekly." },
      { ...work, list: ["b", "a"] }, { ...work, list: ["a"] }]) {
      expect(marketingMarkOf(other)).not.toBe(marketingMarkOf(work));
    }
  });
  it("leaves out the fields that are not the work", () => {
    expect(marketingMarkOf({ ...work, approval: 1 }, ["approval"]))
      .toBe(marketingMarkOf(work));
  });
});
