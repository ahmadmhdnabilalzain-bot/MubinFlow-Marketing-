// Rule 5ay: films are made in 1080p and 720p only.
import { describe, expect, it } from "vitest";
import { extractFrames } from "../src";

describe("frames of a film", () => {
  it("refuses 4K frames", async () => {
    const r = await extractFrames({ source: "/none.mp4", outDir: "/o",
      fps: 10, width: 3840 });
    expect(r.ok ? "" : r.message).toMatch(/1080p or 720p/);
  });
});
