// What the ads service says it does is what it does: nothing about
// watched comments while no door to them is joined.
import { describe, expect, it } from "vitest";
import { ADS_WIRED_DOORS } from "../src/ads-accounts";
import { causeViewOver } from "../src/ads-cause";

const rec = { get: async () => undefined, list: async () => [],
  put: async () => undefined };
const view = (doors?: object) => causeViewOver(rec as never,
  "2026-12-25T00:00:00.000Z", "c", "o", doors as never);

describe("the comment watch on the ads page", () => {
  it("names no platform while no comment door is joined", async () => {
    expect(Object.keys(ADS_WIRED_DOORS)).toEqual([]);
    expect((await view()).watched).toEqual([]);
  });
  it("names each platform whose door is joined", async () => {
    expect((await view({ meta: {} })).watched).toEqual(["meta"]);
  });
});
