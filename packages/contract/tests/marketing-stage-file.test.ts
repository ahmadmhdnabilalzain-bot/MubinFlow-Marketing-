import { describe, expect, it } from "vitest";
import { MARKETING_ARTIFACTS, MARKETING_STAGE_FILE } from "../src";

const REACH = ["social-media-manager", "seo-specialist",
  "community-manager", "trend-analyst"];

describe("generated MARKETING_STAGE_FILE follows the rule", () => {
  it.each(MARKETING_ARTIFACTS.map((a) => [a.id, a] as const))(
    "%s", (id, a) => {
      const want = a.stage === "execution"
        ? (REACH.includes(a.producer) ? "reach" : "convert")
        : ["optimisation", "reporting", "operations"].includes(a.stage)
          ? "results" : a.stage;
      expect((MARKETING_STAGE_FILE as Record<string, string>)[id])
        .toBe(want);
    });
});
