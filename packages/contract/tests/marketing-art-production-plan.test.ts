import { describe, expect, it } from "vitest";
import {
  MarketingProductionPlan,
} from "../src/marketing-art-production-plan";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("production-plan");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingProductionPlan, withPath(good, p, v));

describe("production-plan", () => {
  it("accepts the pack's example", () => {
    const r = MarketingProductionPlan.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing brief line", "body.piece.briefLine", undefined],
    ["a piece kind outside the list", "body.piece.kind", "film"],
    ["a route outside the list", "body.routes.0.route", "bought"],
    ["a step kind outside the list", "body.steps.steps.0.kind", "retry"],
    ["an estimate that is a decimal", "body.steps.steps.0.estimate", 1.5],
    ["a step id with capitals", "body.steps.steps.0.stepId", "Music Bed"],
    ["a score above ten", "body.planScore.lines.0.score", 11],
    ["a task done by neither", "body.whoDoesWhat.0.doneBy", "robot"],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it("rejects a piece estimate that is not the sum of its steps", () => {
    const p = "body.steps.pieceEstimate";
    expect(path(p, 1400000)).toBe(p);
  });
  it("rejects a step declared twice", () => {
    const p = "body.steps.steps.1.stepId";
    expect(path(p, "music-bed")).toBe(p);
  });
  it("rejects a right size for a destination that is not in the plan", () => {
    const p = "body.rightSize.0.destinationId";
    expect(path(p, "D9")).toBe(p);
  });
  it("rejects an average that is not the mean of the scores", () => {
    const p = "body.planScore.average";
    expect(path(p, 8.4)).toBe(p);
  });
  it("rejects a plan that fails gate 0 and goes to sign-off", () => {
    const g = withPath(good, "body.planScore.gate0.passed", false);
    expect(firstIssuePath(MarketingProductionPlan, g))
      .toBe("body.planScore.verdict");
  });
  it("rejects a video plan without its video-brief", () => {
    const refs = (good as any).envelope.builtFrom
      .filter((r: any) => r.artifact !== "video-brief");
    expect(path("envelope.builtFrom", refs)).toBe("envelope.builtFrom");
  });
  it("accepts a plan with no paid step and an estimate of zero", () => {
    let d = withPath(good, "body.steps.steps", []);
    d = withPath(d, "body.steps.pieceEstimate", 0);
    expect(MarketingProductionPlan.safeParse(d).success).toBe(true);
  });
  it("asks a picture for its ratios, and only a picture", () => {
    expect(path("body.piece.kind", "picture")).toBe("body.piece.ratios");
    const pic = withPath(withPath(good, "body.piece.kind", "picture"),
      "body.piece.ratios", ["4:5", "9:16"]);
    const r = MarketingProductionPlan.safeParse(pic);
    expect(r.success ? [] : r.error.issues.map((x) => x.path.join("."))
      .filter((x) => x.includes("ratios"))).toEqual([]);
    expect(path("body.piece.ratios", ["4:5"])).toBe("body.piece.ratios");
    expect(path("body.piece.ratios", ["wide"])).toBe(
      "body.piece.ratios.0");
  });
  describe("shoots", () => {
    const row = {
      shooter: "Outside crew", date: "2027-02-10", place: "Marina walk",
      items: "Hero product, three set-ups", priceLine: "Shoot, day rate",
      permit: { authority: "Film office", status: "applied" },
    };
    const shoots = (v: unknown) =>
      firstIssuePath(MarketingProductionPlan, withPath(good, "body.shoots", v));
    it("is optional, and may say that no shoot is booked", () => {
      expect(good.body.shoots).toHaveProperty("notApplicable");
      const { shoots: _s, ...rest } = good.body;
      expect(firstIssuePath(MarketingProductionPlan,
        { ...good, body: rest })).toBe("");
    });
    it("accepts a row with a permit, and one with none needed", () => {
      expect(shoots([row])).toBe("");
      expect(shoots([{ ...row, permit: { notApplicable: "Studio" } }]))
        .toBe("");
    });
    it("takes a permit reference, optional", () => {
      const permit = { authority: "Film office", reference: "F-1",
        status: "granted" };
      expect(shoots([{ ...row, permit }])).toBe("");
    });
    it.each([
      ["a status outside the list", { ...row,
        permit: { authority: "A", status: "pending" } }],
      ["a date that is not a date", { ...row, date: "10 Feb" }],
      ["a missing price line", { ...row, priceLine: undefined }],
    ])("rejects %s", (_n, bad) => {
      expect(shoots([bad])).toMatch(/^body\.shoots/);
    });
  });
});
