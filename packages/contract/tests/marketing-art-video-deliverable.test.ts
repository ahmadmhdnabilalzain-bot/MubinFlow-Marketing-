import { describe, expect, it } from "vitest";
import {
  MarketingVideoDeliverable,
} from "../src/marketing-art-video-deliverable";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("video-deliverable");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingVideoDeliverable, withPath(good, p, v));

describe("video-deliverable", () => {
  it("accepts the pack's example", () => {
    const r = MarketingVideoDeliverable.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing job", "body.summary.job", undefined],
    ["a file name with a capital", "body.files.0.fileName",
      "Rim_c0142_vid_9x16_ar_v2.mp4"],
    ["a file name without a version", "body.files.0.fileName",
      "rim_c0142_vid_9x16_ar.mp4"],
    ["a duration that is text", "body.files.0.durationSeconds", "22 s"],
    ["a result outside the closed list", "body.checkReport.0.result", "ok"],
    ["a check item above the list", "body.checkReport.0.item", 99],
    ["a score above ten", "body.makersScores.lines.0.score", 11],
    ["a manifest kind outside the list", "body.rightsAndAssets.manifest.0.kind",
      "permit"],
    ["an actual cost that is a decimal", "body.cost.actual", 1.5],
    ["a changelog date in words", "body.changelog.0.date", "9 February"],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it("rejects a fail with no action", () => {
    const p = "body.checkReport.2.action";
    expect(path(p, undefined)).toBe(p);
  });
  it("rejects an item checked twice", () => {
    const p = "body.checkReport.1.item";
    expect(path(p, 2)).toBe(p);
  });
  it("rejects a total that is not the sum of the lines", () => {
    const p = "body.makersScores.total";
    expect(path(p, 90)).toBe(p);
  });
  it("rejects a line scored twice", () => {
    const p = "body.makersScores.lines";
    const lines = (good as any).body.makersScores.lines.slice(0, 10);
    expect(path(p, [...lines, lines[0]])).toBe(p);
  });
  it("rejects an item held for a person that is not listed", () => {
    const p = "body.stillToConfirm";
    expect(path(p, { notApplicable: "nothing held" })).toBe(p);
  });
  it("rejects a disclosure for a destination with no file", () => {
    const p = "body.rightsAndAssets.disclosure.0.destinationId";
    expect(path(p, "D9")).toBe(p);
  });
  it("rejects a cost past twice the estimate without a release", () => {
    const p = "body.cost.operatorRelease";
    const d = withPath(good, "body.cost.actual", 3100000);
    expect(firstIssuePath(MarketingVideoDeliverable, d)).toBe(p);
  });
  it("rejects a document without its production-plan", () => {
    const refs = (good as any).envelope.builtFrom
      .filter((r: any) => r.artifact !== "production-plan");
    expect(path("envelope.builtFrom", refs)).toBe("envelope.builtFrom");
  });
  it("accepts a silent file and no AI use", () => {
    let d = withPath(good, "body.files.0.loudness", { notApplicable: "mute" });
    d = withPath(d, "body.rightsAndAssets.aiUse", { notApplicable: "none" });
    expect(MarketingVideoDeliverable.safeParse(d).success).toBe(true);
  });
});
