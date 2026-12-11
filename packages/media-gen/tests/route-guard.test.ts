// The client-work guard: barred tiers, 480p and 4K without the ask.
import { describe, expect, it } from "vitest";
import { clientWorkGuard } from "../src/route-guard";

describe("clientWorkGuard", () => {
  it("passes a plain 720p and 1080p row", () => {
    expect(clientWorkGuard({ model: "Seedance 2.5", size: "1080p" }))
      .toBeUndefined();
    expect(clientWorkGuard({ model: "Wan 3.0", row: "alibaba/wan-3.0" }))
      .toBeUndefined();
  });
  it("refuses Flash, Lite, Mini and draft rows", () => {
    for (const m of ["Seedance 2.5 Flash", "veo3.1/lite",
      "seedance-2-0-mini-260615", "Wan draft"]) {
      expect(clientWorkGuard({ model: m })?.ok, m).toBe(false);
    }
  });
  it("refuses 480p in a name or a size", () => {
    expect(clientWorkGuard({ model: "Wan", size: "480p" })?.ok).toBe(false);
    expect(clientWorkGuard({ model: "x:480-720" })?.ok).toBe(false);
  });
  it("refuses 4K without the written ask and allows it with", () => {
    expect(clientWorkGuard({ model: "Kling", size: "4K" })?.ok)
      .toBe(false);
    expect(clientWorkGuard({ model: "Kling", row: "x/4k/y" })?.ok)
      .toBe(false);
    expect(clientWorkGuard({ model: "Kling", size: "4K" }, true))
      .toBeUndefined();
  });
  it("does not trip on 1480 or 4000 style numbers", () => {
    expect(clientWorkGuard({ model: "m", size: "1480" })).toBeUndefined();
  });
});
