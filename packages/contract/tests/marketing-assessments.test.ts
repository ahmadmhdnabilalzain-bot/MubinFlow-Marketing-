import { describe, expect, it } from "vitest";
import {
  MarketingAssessmentBody,
  marketingSchemaFor,
} from "../src";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("assessment-website");
const bodyPath = (p: string, v: unknown) =>
  firstIssuePath(MarketingAssessmentBody, withPath(good.body, p, v));

describe("the website assessment", () => {
  it("accepts the example", () => {
    const r = marketingSchemaFor("assessment-website").safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
});


describe("an assessment body", () => {
  it("needs three findings", () => {
    const f = good.body.findings.slice(0, 2);
    expect(bodyPath("findings", f)).toBe("findings");
  });
  it("refuses an observed finding that rests on nothing looked at", () => {
    const f = structuredClone(good.body.findings);
    f[0].evidence = "Seen somewhere.";
    delete f[0].restsOn;
    expect(bodyPath("findings", f)).toBe("findings.0.restsOn");
  });
  it("refuses a looked row seen at no address", () => {
    expect(bodyPath("looked.0.where", "intake")).toBe("looked.0.where");
  });
  it("refuses an opportunity because of no finding", () => {
    expect(bodyPath("opportunities.0.because", ["nope"]))
      .toBe("opportunities.0.because.0");
  });
  it("refuses a top three naming no opportunity", () => {
    expect(bodyPath("topThree", ["zzz"])).toBe("topThree.0");
  });
  it("refuses one opportunity named twice in the top three", () => {
    expect(bodyPath("topThree", ["o1", "o2", "o3", "o3"]))
      .toBe("topThree.3");
  });
  it.each(["This will double your orders.", "We guarantee page one.",
    "It lifts sales by 40% more than now."])("refuses %s", (s) => {
    expect(bodyPath("opportunities.0.effect", s))
      .toBe("opportunities.0.effect");
  });
  it("is signed by the lead of the team, not another", () => {
    expect(firstIssuePath(marketingSchemaFor("assessment-website") as any,
      withPath(good, "envelope.signOff.by", "creative-director")))
      .toBe("envelope.signOff.by");
  });
});
