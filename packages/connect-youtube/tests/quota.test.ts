// The quota table is data with its page and day; an old one refuses.
import { describe, expect, it } from "vitest";
import { ALLOWANCE, COST, PAGE, READ_ON } from "../src";

describe("the quota estimate", () => {
  it("holds the figures the quota page states", () => {
    expect(COST["thumbnails.set"]).toBe(50);
    expect(COST["comments.insert"]).toBe(50);
    expect(COST["videos.list"]).toBe(1);
    expect(ALLOWANCE).toEqual({ uploads: 100, otherUnits: 10_000 });
  });
});
