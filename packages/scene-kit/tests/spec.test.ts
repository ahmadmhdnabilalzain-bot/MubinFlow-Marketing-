// The error a bad scene spec raises carries every problem, not the first.
import { describe, expect, it } from "vitest";
import { SpecError } from "../src/render/spec";

describe("SpecError", () => {
  it("keeps every problem and says them all in its message", () => {
    const e = new SpecError(["no objects", "canvas too large"]);
    expect(e).toBeInstanceOf(Error);
    expect(e.problems).toEqual(["no objects", "canvas too large"]);
    expect(e.message).toBe(
      "invalid scene spec: no objects; canvas too large");
  });
});
