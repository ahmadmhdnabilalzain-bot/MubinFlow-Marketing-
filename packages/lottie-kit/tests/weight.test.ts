import { describe, expect, it } from "vitest";
import { loader, successTick, toJson, weight } from "../src";

describe("weight", () => {
  it("a loader is under 30 KB", () => {
    expect(weight(loader())).toBeLessThan(30 * 1024);
  });

  it("the tick is under 30 KB too", () => {
    expect(weight(successTick())).toBeLessThan(30 * 1024);
  });

  it("is the size of the shipped text", () => {
    const l = loader();
    expect(weight(l)).toBe(toJson(l).length);
    expect(toJson(l)).not.toMatch(/\n| {2}/);
  });

  it("builds the same bytes every time", () => {
    expect(toJson(loader())).toBe(toJson(loader()));
  });
});
