import { describe, expect, it } from "vitest";
import {
  MARKETING_HIDDEN_MODELS, marketingClientWordIn, marketingHiddenNameIn,
} from "../src/marketing-hidden-names";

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
  it("finds every listed model and provider, in a sentence (4bn)", () => {
    for (const n of MARKETING_HIDDEN_MODELS) {
      expect(marketingHiddenNameIn(`Your films come from ${n}, today.`), n)
        .not.toBeNull();
    }
  });
  it("finds how the work was made, and leaves marketing figures (4bn)",
    () => {
      for (const t of ["Six agents worked on it", "It cost us AED 40",
        "How many agents made this", "12 minutes of machine time",
        "Our generation cost fell"]) {
        expect(marketingClientWordIn(t), t).not.toBeNull();
      }
      for (const t of ["Cost per click fell to AED 2",
        "Estate agents answer in a day", "3 films of 30 seconds each"]) {
        expect(marketingClientWordIn(t), t).toBeNull();
      }
    });
});
