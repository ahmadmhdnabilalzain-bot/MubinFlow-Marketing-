import { describe, expect, it } from "vitest";
import { loadFixture } from "../../../contract/tests/marketing-fixture";
import {
  marketingPlanHasSound, marketingReviewersNotAsked,
} from "../../src/marketing/reviewers-when";

const body = loadFixture("generation-plan").body as
  { assets: { kind: string }[] };
const only = (...kinds: string[]) => ({ assets: body.assets.filter((a) =>
  kinds.includes(a.kind)) });

describe("the sound designer reviews a plan that has sound", () => {
  it("is asked where the plan has voice, effects or music", () => {
    expect(marketingPlanHasSound(body)).toBe(true);
    for (const k of ["voice", "effects", "music"]) {
      const b = { assets: [{ kind: k }] };
      expect(marketingReviewersNotAsked("generation-plan", b)).toEqual([]);
    }
  });
  it("is not asked of a plan of pictures and films", () => {
    const b = only("picture", "film-from-still");
    expect(marketingPlanHasSound(b)).toBe(false);
    expect(marketingReviewersNotAsked("generation-plan", b))
      .toEqual(["sound-designer"]);
  });
  it("asks the film editor only of a film's production plan", () => {
    const plan = (kind: string, declares: string[]) =>
      ({ piece: { kind, declares } });
    const gen = ["piece-is-generated"];
    expect(marketingReviewersNotAsked("production-plan",
      plan("video", gen))).toEqual([]);
    expect(marketingReviewersNotAsked("production-plan",
      plan("motion", gen))).toEqual([]);
    expect(marketingReviewersNotAsked("production-plan",
      plan("picture", gen))).toEqual(["film-editor"]);
  });
  it("asks the generation specialist only of a generated piece", () => {
    const p = { piece: { kind: "video",
      declares: ["piece-needs-compositing"] } };
    expect(marketingReviewersNotAsked("production-plan", p))
      .toEqual(["generation-specialist"]);
    expect(marketingReviewersNotAsked("production-plan", { piece: {
      kind: "picture", declares: [] } }))
      .toEqual(["film-editor", "generation-specialist"]);
  });
  it("asks nothing different of any other document", () => {
    expect(marketingReviewersNotAsked("design-deliverable", only("picture")))
      .toEqual([]);
    expect(marketingReviewersNotAsked("generation-plan", null))
      .toEqual(["sound-designer"]);
  });
});
