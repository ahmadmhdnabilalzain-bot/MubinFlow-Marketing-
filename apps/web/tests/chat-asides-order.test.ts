// An order's own chat reads in the same order as the intake (5bz).
import { describe, expect, it } from "vitest";
import { withAsides } from "../src/lib/thread";

describe("an order chat's question asked while we worked", () => {
  it("sits before the answer, in turns without a time", () => {
    const turns = [{ from: "client", text: "bigger" },
      { from: "agent", text: "noted" }];
    expect(withAsides(turns, [{ base: 0, text: "there?" }])).toEqual([
      turns[0], { from: "client", text: "there?" }, turns[1]]);
  });
});
