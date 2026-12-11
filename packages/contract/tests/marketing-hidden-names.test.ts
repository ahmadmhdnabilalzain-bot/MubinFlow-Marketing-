import { describe, expect, it } from "vitest";
import { marketingHiddenNameIn } from "../src/marketing-hidden-names";

describe("what a client never reads", () => {
  it.each([
    ["Made with Seedance 2.0", "seedance"],
    ["films by Nano Banana", "nano banana"],
    ["voice from ElevenLabs", "elevenlabs"],
    ["the intake_read tool", "intake_read"],
    ["a GPT image render", "gpt image"],
    ["clips from MiniMax", "minimax"],
    ["Alibaba's film model", "alibaba"],
    ["the Happy Wan route", "happy wan"],
    ["cut out with Bria", "bria"],
    ["the Wan 3.0 route", "wan 3.0"],
    ["a wan-3.0 clip", "wan 3.0"],
    ["Wan 3 films", "wan 3"],
  ])("finds a name in %s", (text, name) => {
    expect(marketingHiddenNameIn(text)).toBe(name);
  });
  it("matches whole names only, and leaves platforms alone", () => {
    expect(marketingHiddenNameIn("An omnichannel plan on Google Ads"))
      .toBeNull();
    expect(marketingHiddenNameIn("3 creator-style films of 30 seconds"))
      .toBeNull();
  });
});
