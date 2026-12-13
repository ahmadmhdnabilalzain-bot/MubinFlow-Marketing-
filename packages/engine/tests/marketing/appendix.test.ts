import { describe, expect, it } from "vitest";
import { marketingAppendix } from "../../src/marketing";

const doc = (d: string, version: number, status: string) => ({
  envelope: { artifact: `assessment-${d}`, version, status,
    date: "2026-12-06", signOff: { by: "creative-director",
      date: "2026-12-07" } },
  body: { looked: [{ what: "Home page", where: "https://x.example/",
    how: "seen" }],
  findings: [{ id: "f1", finding: "The headline is vague.",
    evidence: "Home page, top.", grade: "observed" }],
  topThree: ["o1"], notAssessed: [{ what: "Ads", why: "No access." }] } });

describe("the appendix of a proposal", () => {
  it("is the newest signed assessment of each discipline, unchanged",
    () => {
      const a = marketingAppendix([doc("copy", 1, "signed-off"),
        doc("copy", 2, "signed-off"), doc("copy", 3, "in-review"),
        doc("social", 1, "draft")]);
      expect(a.parts.map((p) => [p.discipline, p.version]))
        .toEqual([["copy", 2]]);
      expect(a.parts[0]?.findings[0]?.finding)
        .toBe("The headline is vague.");
      expect(a.parts[0]?.maker).toBe("copywriter");
      expect(a.missing).toContain("social");
      expect(a.missing).not.toContain("copy");
    });
});
