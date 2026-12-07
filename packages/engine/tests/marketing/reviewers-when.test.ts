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
  it("asks nothing different of any other document", () => {
    expect(marketingReviewersNotAsked("production-plan", only("picture")))
      .toEqual([]);
    expect(marketingReviewersNotAsked("generation-plan", null))
      .toEqual(["sound-designer"]);
  });
});
