// A caption too long for its platform is refused before anyone approves
// it, so posting never has one to cut.
import { describe, expect, it } from "vitest";
import { captionFaults } from "../src/social-caption-gate";

const piece = (platform: string, words: string) => ({ id: "p1",
  kind: "post", platform, day: "2026-12-25", caption: { en: words },
  files: [], standIn: false }) as never;

describe("a caption too long for its platform", () => {
  it.each(["instagram", "facebook", "linkedin", "tiktok", "snapchat",
    "x", "threads"])("is refused on %s", async (platform) => {
    const faults = await captionFaults(piece(platform,
      "We fit kitchens. ".repeat(5_000)));
    expect(faults.join("\n")).toMatch(/characters|too long|long/i);
  }, 60_000);
});
