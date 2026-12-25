import { describe, expect, it } from "vitest";
import { SPOTIFY_SPOT } from "../src/audio-data";

describe("an audio advert's true peak", () => {
  it("is held at -2 dBTP and exported there", () => {
    expect(SPOTIFY_SPOT.loudness?.maxTruePeakDb).toBe(-2);
    expect(JSON.stringify(SPOTIFY_SPOT)).toContain("TP=-2:");
    expect(JSON.stringify(SPOTIFY_SPOT)).not.toContain("-1 dBTP");
  });
});
