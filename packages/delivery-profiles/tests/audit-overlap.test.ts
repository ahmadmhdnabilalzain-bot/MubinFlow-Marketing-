import { describe, expect, it } from "vitest";
import { buildCues } from "../src/captions-build";
import { LIMITS_WIDE } from "../src/captions-limits";

describe("two speakers close together", () => {
  it("ends a caption before the next begins", () => {
    const cues = buildCues([
      { text: "Yes.", start: 1, end: 1.05, speaker: "a" },
      { text: "No.", start: 1.1, end: 1.6, speaker: "b" },
    ], "en", LIMITS_WIDE.en);
    expect(cues).toHaveLength(2);
    expect(cues[0]!.end).toBeLessThanOrEqual(cues[1]!.start);
  });
});
