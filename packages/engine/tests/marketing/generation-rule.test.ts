import { describe, expect, it } from "vitest";
import type { MarketingGenerationAsset } from "@payroll/contract";
import { loadFixture } from "../../../contract/tests/marketing-fixture";
import {
  marketingGenerationAllows, marketingGenerationView,
  type MarketingGenerationFacts,
} from "../../src/marketing/generation-rule";
import type { MarketingAttemptMade } from "../../src/marketing/attempts";

const doc = loadFixture("generation-plan") as {
  envelope: { status: "signed-off" };
  body: { assets: MarketingGenerationAsset[]; total: { total: number } } };
const plan = marketingGenerationView(doc);
const PIECE = "piece-1";
const job = (step: string, state: MarketingAttemptMade["state"],
  cost = 0): MarketingAttemptMade => ({ piece: PIECE, step, state,
  ...(cost > 0 ? { cost } : {}) });

const facts = (step: string, over: Partial<MarketingGenerationFacts> = {}):
MarketingGenerationFacts => {
  const a = plan.assets.find((x) => x.id === step);
  return { request: { piece: PIECE, stepId: step,
    model: a?.model ?? "unknown" }, plan,
  estimate: (a?.estimate ?? 2) / (a?.attempts ?? 1),
  history: [], ...over };
};
const code = (f: MarketingGenerationFacts) => {
  const r = marketingGenerationAllows(f);
  return r.ok ? "ok" : r.code;
};

describe("a paid request belongs to a signed generation plan", () => {
  it("allows the first asset of a signed plan, at its estimate", () => {
    const r = marketingGenerationAllows(facts("steam-plate"));
    expect(r.ok && r.asset.id).toBe("steam-plate");
  });
  it("refuses a request when the piece has no plan", () => {
    expect(code(facts("steam-plate", { plan: null }))).toBe("no-plan");
  });
  it("refuses a plan that is only a draft or in review", () => {
    for (const status of ["draft", "in-review", "changes-requested"] as const) {
      expect(code(facts("steam-plate", { plan: { ...plan, status } })))
        .toBe("plan-not-signed");
    }
    expect(code(facts("steam-plate", { plan: { ...plan,
      status: "released" } }))).toBe("ok");
  });
  it("refuses a step the plan does not name", () => {
    expect(code(facts("steam-plate", { request: { piece: PIECE,
      stepId: "bonus-shot", model: "image-model-1" } }))).toBe("not-in-plan");
  });
  it("refuses a model that is not the one the plan names", () => {
    expect(code(facts("steam-plate", { request: { piece: PIECE,
      stepId: "steam-plate", model: "another-model" } })))
      .toBe("model-differs");
  });
  it("accepts the asset's fallbackModel as the model, checked alike",
    () => {
      const withFb = { ...plan, assets: plan.assets.map((a) => ({ ...a,
        fallbackModel: "fallback-model-1" })) };
      const ask = (model: string, estimate?: number) => facts("steam-plate",
        { plan: withFb, request: { piece: PIECE, stepId: "steam-plate",
          model }, ...(estimate === undefined ? {} : { estimate }) });
      expect(code(ask("fallback-model-1"))).toBe("ok");
      expect(code(ask("fallback-model-1", 50001))).toBe("over-estimate");
      expect(code(ask("another-model"))).toBe("model-differs");
      expect(code(facts("steam-plate", { request: { piece: PIECE,
        stepId: "steam-plate", model: "fallback-model-1" } })))
        .toBe("model-differs");
    });
  it("refuses a call dearer than one attempt's share of the estimate", () => {
    expect(code(facts("steam-plate", { estimate: 50001 })))
      .toBe("over-estimate");
    expect(code(facts("steam-plate", { estimate: 50000 }))).toBe("ok");
  });
  it("makes a film wait for the still it follows to be accepted", () => {
    expect(code(facts("steam-motion"))).toBe("after-not-accepted");
    expect(code(facts("steam-motion", { history: [
      job("steam-plate", "succeeded", 100000)] })))
      .toBe("after-not-accepted");
    expect(code(facts("steam-motion", { history: [
      job("steam-plate", "accepted", 100000)] }))).toBe("ok");
  });
  it("lets an asset be tried as often as its plan says, no more", () => {
    const one = [job("steam-plate", "rejected", 100000)];
    expect(code(facts("steam-plate", { history: one }))).toBe("ok");
    const two = [...one, job("steam-plate", "rejected", 100000)];
    expect(code(facts("steam-plate", { history: two })))
      .toBe("attempts-used");
  });
  it("does not count an attempt that was refused and not charged", () => {
    const h = [job("steam-plate", "refused"), job("steam-plate", "failed"),
      job("steam-plate", "rejected", 100000)];
    expect(code(facts("steam-plate", { history: h }))).toBe("ok");
  });
  it("does not buy an asset that is accepted", () => {
    expect(code(facts("steam-plate", { history: [
      job("steam-plate", "accepted", 100000)] }))).toBe("already-accepted");
  });
  it("counts only the jobs of the piece asked about", () => {
    const other = { ...job("steam-plate", "rejected", 100000),
      piece: "piece-2" };
    expect(code(facts("steam-plate", { history: [other, other] })))
      .toBe("ok");
  });
  it("refuses a call that would pass the plan's total", () => {
    const spent = [job("music-bed", "rejected", 1_250_000)];
    expect(code(facts("steam-plate", { history: spent })))
      .toBe("over-total");
  });
  it("refuses a plan whose total is above the money reserved", () => {
    expect(code(facts("steam-plate", { reserved: 1_000_000 })))
      .toBe("over-reserve");
    expect(code(facts("steam-plate", { reserved: 1_500_000 }))).toBe("ok");
  });
  it("is the same for the Media port's own request", () => {
    // `MarketingMediaRequest` carries these three fields and more.
    const wide = { piece: PIECE, stepId: "steam-plate",
      model: "image-model-1", provider: "image-provider-a",
      component: "x", requestSheet: "r" };
    expect(code(facts("steam-plate", { request: wide }))).toBe("ok");
  });
});
