import { describe, expect, it } from "vitest";
import { MarketingWebsiteMotionChoice, marketingMotionIsMoving }
  from "../src/marketing-art-website-motion-choice";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("website-motion-choice");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingWebsiteMotionChoice, withPath(good, p, v));

describe("website-motion-choice", () => {
  it("accepts the pack's example", () => {
    const r = MarketingWebsiteMotionChoice.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it("5bb: a film and made 3D are made apart, live 3D is not", () => {
    expect(marketingMotionIsMoving("live-3d")).toBe(false);
    expect(marketingMotionIsMoving("made-3d")).toBe(true);
    expect(marketingMotionIsMoving("film")).toBe(true);
  });
  it.each([
    ["a motion that is not offered", "body.choice.motion", "parallax",
      "body.choice.motion"],
    ["the owner choosing on a client job",
      "body.choice.decidedBy.role", "owner",
      "body.choice.decidedBy.role"],
    ["a client choosing on our own site", "body.choice.job",
      "agency-only", "body.choice.decidedBy.role"],
    ["a document not built from the pictures", "envelope.builtFrom",
      [{ artifact: "website-concept", version: 1 }],
      "envelope.builtFrom"],
  ] as [string, string, unknown, string][])("rejects %s", (_n, p, v, at) => {
    expect(path(p, v)).toBe(at);
  });
});
