// At delivery the made pieces are counted again: the client never gets
// another mix than the one bought (LEDGER 5dj). What a piece holds is
// counted, never its `form` label.
import { describe, expect, it } from "vitest";
import { deliveredFault } from "../src/social-mix-delivered";

const post = { kind: "post" as const, files: ["p.png"] };
const carousel = { kind: "carousel" as const,
  files: ["1.png", "2.png", "3.png"] };
const motion = { kind: "reel" as const, files: ["m.mp4"],
  film: { file: "m.mp4", uses: { component: "headline" } } };
const cine = { kind: "reel" as const, files: ["c.mp4"],
  film: { file: "c.mp4", route: "generated" } };
const mix = { static: 1, carousel: 1, motion: 1, cinematic: 1 };

describe("the mix at delivery", () => {
  it("passes the mix that was bought", () => {
    expect(deliveredFault([post, carousel, motion, cine], mix))
      .toBeNull();
  });

  it("refuses another mix, saying what is bought and made", () => {
    expect(deliveredFault([post, post, post, post], mix)).toBe(
      "bought 1 static, 1 carousel, 1 motion, 1 cinematic; "
      + "made 4 static, 0 carousel, 0 motion, 0 cinematic");
  });

  it("does not count a label over what the piece holds", () => {
    const labelled = [post, { ...carousel, files: ["1.png"],
      form: "carousel" as const }, { ...post, kind: "reel" as const,
      form: "motion" as const }, cine];
    expect(deliveredFault(labelled, mix))
      .toContain("made 1 static, 0 carousel, 0 motion, 1 cinematic");
  });

  it("counts no failed film", () => {
    const failed = { ...motion, film: { error: "no render" } };
    expect(deliveredFault([post, carousel, failed, cine], mix))
      .toContain("0 motion");
  });
});
