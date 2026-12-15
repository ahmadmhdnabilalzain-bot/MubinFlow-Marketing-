// The web developer reads the generation plan; the quality reviewer
// reviews the landing page build, with the CRO and SEO specialists.
import { describe, expect, it } from "vitest";
import { MARKETING_ARTIFACTS } from "../src/marketing-org";

const row = (id: string) => MARKETING_ARTIFACTS.find((a) => a.id === id)!;

describe("the web developer's hand-offs", () => {
  it("consumes the generation plan", () => {
    expect(row("generation-plan").consumers).toContain("web-developer");
  });
  it("has the quality reviewer on the landing page build", () => {
    const r = row("landing-page-build").reviewers as readonly string[];
    expect(r).toEqual(expect.arrayContaining(["cro-specialist",
      "seo-specialist", "quality-reviewer"]));
  });
  it("keeps the generation plan's own reviewer", () => {
    expect(row("generation-plan").reviewers).toEqual(["quality-reviewer"]);
  });
});
