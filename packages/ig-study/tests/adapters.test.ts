import { describe, expect, it } from "vitest";
import { liveDescriber, liveFetcher } from "../src";

describe("live adapters are off unless switched on", () => {
  it("refuses a media fetch when off", async () => {
    await expect(liveFetcher(false).fetch("https://x/y.mp4", "/tmp/none"))
      .rejects.toThrow("off");
  });
  it("refuses to describe with no viewer", async () => {
    await expect(liveDescriber(null, "c", (f) => f)
      .describe("f.mp4", [], [])).rejects.toThrow("off");
  });
  it("gives each shot the segments that overlap it", async () => {
    const av = { async describe() {
      return { ok: true as const, record: { structure: [
        { from: 0, to: 1800, what: "cot close-up" },
        { from: 1800, to: 4000, what: "room wide" }] } };
    } };
    const d = liveDescriber(av, "c", (f) => f);
    const out = await d.describe("f.mp4", [
      { index: 0, startS: 0, endS: 2 }, { index: 1, startS: 2, endS: 4 }],
    []);
    expect(out).toEqual(["cot close-up; room wide", "room wide"]);
  });
});
