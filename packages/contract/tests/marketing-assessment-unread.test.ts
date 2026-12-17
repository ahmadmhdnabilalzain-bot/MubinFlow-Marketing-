// A platform that cannot be read (round 34, AS1): the area is not
// assessed, with what unlocks it, and three findings are not wanted of
// it; an observed finding may rest on a quoted line.
import { describe, expect, it } from "vitest";
import {
  MARKETING_NO_PUBLIC_READ,
  MARKETING_UNLOCKS,
  MarketingAssessmentBody,
} from "../src";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("assessment-website");
const at = (p: string, v: unknown) =>
  firstIssuePath(MarketingAssessmentBody, withPath(good.body, p, v));
const row = (extra: object) => ({ what: "Instagram profile",
  why: "Its robots file bars an outside read before a sale.",
  wouldLetItBe: "The client connects it or sends an export.", ...extra });

describe("a platform that cannot be read", () => {
  it("names Instagram and Facebook and four ways to unlock", () => {
    expect(MARKETING_NO_PUBLIC_READ).toEqual(["instagram", "facebook"]);
    expect(MARKETING_UNLOCKS).toEqual(["own-connection", "official-api",
      "client-export", "client-screenshot"]);
  });
  it("keeps the three-finding minimum without such an area", () => {
    expect(at("findings", good.body.findings.slice(0, 1))).toBe("findings");
  });
  it("lifts the minimum for a whole area not assessed with its unlock",
    () => {
      const body = withPath(good.body, "findings", []);
      body.notAssessed = [row({ whole: true,
        unlockedBy: ["own-connection", "client-export"] })];
      body.opportunities[0].because = ["x"];
      const r = MarketingAssessmentBody.safeParse(body);
      const paths = r.success ? [] : r.error.issues.map((i) =>
        i.path.join("."));
      expect(paths).not.toContain("findings");
    });
  it("refuses a whole area not assessed that says nothing of an unlock",
    () => {
      const body = withPath(good.body, "findings", []);
      body.notAssessed = [row({ whole: true })];
      const r = MarketingAssessmentBody.safeParse(body);
      const paths = r.success ? [] : r.error.issues.map((i) =>
        i.path.join("."));
      expect(paths).toContain("notAssessed.0.unlockedBy");
    });
  it("refuses an unlock that is no allowed source", () => {
    const n = [row({ unlockedBy: ["scraping"] })];
    expect(at("notAssessed", n)).toBe("notAssessed.0.unlockedBy.0");
  });
});

describe("an observed finding on a quoted line", () => {
  const f = () => {
    const x = structuredClone(good.body.findings);
    x[0].evidence = "The bio says the shop opens at nine.";
    delete x[0].restsOn;
    return x;
  };
  it("passes with a quote of the evidence and where it came from", () => {
    const x = f();
    x[0].quote = "opens at nine";
    x[0].quotedFrom = "intake";
    expect(at("findings", x)).toBe("");
  });
  it("refuses a quote the evidence does not hold", () => {
    const x = f();
    x[0].quote = "opens at ten";
    x[0].quotedFrom = "intake";
    expect(at("findings", x)).toBe("findings.0.quote");
  });
  it("refuses a quote from no address and not from intake", () => {
    const x = f();
    x[0].quote = "opens at nine";
    x[0].quotedFrom = "somewhere";
    expect(at("findings", x)).toBe("findings.0.quotedFrom");
  });
});
