// An onboarding paper is reviewed by every reviewer of its row, whatever
// the client's scope; the signer is not given the paper before.
import { describe, expect, it } from "vitest";
import { marketingReadView } from "../../../src/marketing";
import {
  marketingStepsOf, marketingTriggers,
} from "../../../src/marketing/services/orchestrator-steps";
import { CLIENT, PERIOD, m2aRig, storeDoc } from "./m2a-kit";

const THREE = ["creative-director", "social-media-manager",
  "performance-lead"];

async function stepsFor(reviewed: string[], without: string[]) {
  const r = await m2aRig();
  await storeDoc(r, "win-plan", 1, "in-review", {
    reviews: reviewed.map((by) => ({ by, date: "2026-12-07",
      verdict: "agree" })) });
  const v = await marketingReadView(r.ports, r.ports.store, CLIENT, PERIOD);
  if (!v.ok) throw new Error(v.message);
  const view = { ...v.view, scope: v.view.scope.filter((s) =>
    !without.includes(s)) };
  const s = marketingStepsOf(view, await marketingTriggers(r.ports.store,
    view));
  return (s.ok ? s.steps : []).filter((x) => x.artifact === "win-plan");
}

describe("the win plan's four reviewers", () => {
  it("asks the trend analyst for a client with no organic social",
    async () => {
      const steps = await stepsFor(THREE, ["organic-social"]);
      expect(steps.map((s) => `${s.kind}:${s.by}`))
        .toEqual(["review:trend-analyst"]);
    });
  it("gives the signer only after all four, with no one excused",
    async () => {
      const steps = await stepsFor([...THREE, "trend-analyst"],
        ["organic-social"]);
      expect(steps.map((s) => `${s.kind}:${s.by}`))
        .toEqual(["sign-off:managing-director"]);
      expect(steps[0]!.excused).toBeUndefined();
    });
});
