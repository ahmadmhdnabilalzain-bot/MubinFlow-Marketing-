import { describe, expect, it } from "vitest";
import {
  MARKETING_ASSESSMENT_MAKERS,
  MarketingAgencyRecommendation,
  MarketingAssessmentBody,
  marketingSchemaFor,
} from "../src";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const kinds = Object.keys(MARKETING_ASSESSMENT_MAKERS);

describe("the seven assessments", () => {
  it.each(kinds)("accepts the %s example", (k) => {
    const schema = marketingSchemaFor(`assessment-${k}`) as any;
    const r = schema.safeParse(loadFixture(`assessment-${k}`));
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
});

const good = loadFixture("assessment-search");
const { strands: _strands, ...sharedBody } = good.body;
const bodyPath = (p: string, v: unknown) =>
  firstIssuePath(MarketingAssessmentBody, withPath(sharedBody, p, v));

describe("the search assessment's strands", () => {
  const path = (p: string, v: unknown) => firstIssuePath(
    marketingSchemaFor("assessment-search") as any, withPath(good, p, v));
  it("needs the five strands, one row each", () => {
    expect(path("body.strands.4.strand", "SEO")).toBe("body.strands");
  });
  it("refuses a strand row citing no finding", () => {
    expect(path("body.strands.0.findings", ["zzz"]))
      .toBe("body.strands.0.findings.0");
  });
  it("refuses a report line that promises a result", () => {
    expect(path("body.strands.0.reportLine", "We guarantee page one."))
      .toBe("body.strands.0.reportLine");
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
    expect(firstIssuePath(marketingSchemaFor("assessment-search") as any,
      withPath(good, "envelope.signOff.by", "creative-director")))
      .toBe("envelope.signOff.by");
  });
});

const rec = loadFixture("agency-recommendation");
const at = (p: string, v: unknown) =>
  firstIssuePath(MarketingAgencyRecommendation, withPath(rec, p, v));

describe("agency-recommendation", () => {
  it("has no section that assumes for the client (5dq)", () => {
    const r = MarketingAgencyRecommendation.safeParse(withPath(rec,
      "body.assumed", { assumptions: [{ field: "budget.mediaMonthly",
        assumed: "AED 9,000", because: "a benchmark" }] }));
    expect(r.success).toBe(false);
  });
  it("accepts the example", () => {
    const r = MarketingAgencyRecommendation.safeParse(rec);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it("refuses pieces in a tier that holds no publishing action", () => {
    expect(at("body.tiers.0.plan", [{ platform: "instagram",
      kind: "image", presents: "picture-post", priceEach: "8.03",
      perWeek: 1, reason: "A picture a week." }]))
      .toBe("body.tiers.0.plan");
  });
  it("refuses an empty plan where a publishing action is held", () => {
    expect(at("body.tiers.1.plan", [])).toBe("body.tiers.1.plan");
  });
  it("wants a line on what the sum buys where no piece is named", () => {
    expect(at("body.tiers.0.sumBuys", undefined))
      .toBe("body.tiers.0.sumBuys");
  });
  it("refuses a plan line with no reason or a piece named twice", () => {
    expect(at("body.tiers.1.plan.0.reason", undefined))
      .toBe("body.tiers.1.plan.0.reason");
    const p = structuredClone(rec.body.tiers[1].plan);
    p[1] = { ...p[0] };
    expect(at("body.tiers.1.plan", p)).toBe("body.tiers.1.plan.1");
  });
  it("ties what a client reads to how the piece is made", () => {
    expect(at("body.tiers.1.plan.0.kind", "carousel"))
      .toBe("body.tiers.1.plan.0.kind");
    expect(at("body.tiers.1.plan.1.lengthSeconds", undefined))
      .toBe("body.tiers.1.plan.1.lengthSeconds");
    expect(at("body.tiers.1.plan.0.lengthSeconds", 15))
      .toBe("body.tiers.1.plan.0.lengthSeconds");
  });
  it("names each service once, as a line of its own", () => {
    const v = structuredClone(rec.body.tiers[2].services);
    v[1] = { ...v[0] };
    expect(at("body.tiers.2.services", v)).toBe("body.tiers.2.services.1");
  });
  it("shows no tier without its total and every line price (4bo)", () => {
    expect(at("body.tiers.1.pricesToFollow", true)).toBe("body.tiers.1");
    expect(at("body.tiers.1.plan.0.priceEach", undefined))
      .toBe("body.tiers.1.plan.0.priceEach");
    expect(at("body.tiers.2.services.0.priceForPeriod", undefined))
      .toBe("body.tiers.2.services.0.priceForPeriod");
    expect(at("body.tiers.1.contentForPeriod", undefined))
      .toBe("body.tiers.1.contentForPeriod");
  });
  it("wants the price screen named for work that makes no piece", () => {
    expect(at("body.tiers.2.otherWork", "Priced later."))
      .toBe("body.tiers.2.otherWork");
  });
  it("takes only the assessments made, but at least one", () => {
    expect(at("body.whatWeSaw", rec.body.whatWeSaw.slice(1))).toBe("");
    expect(at("body.whatWeSaw", [])).toBe("body.whatWeSaw");
  });
  it("refuses a discipline named twice", () => {
    const w = structuredClone(rec.body.whatWeSaw);
    w[1].discipline = w[0].discipline;
    expect(at("body.whatWeSaw", w)).toBe("body.whatWeSaw.1.discipline");
  });
  it("refuses a discipline assessed by the wrong agent", () => {
    expect(at("body.whatWeSaw.0.by", "copywriter"))
      .toBe("body.whatWeSaw.0.by");
  });
  it("needs three tiers in order, none cheaper", () => {
    const t = structuredClone(rec.body.tiers);
    t[1].contentForPeriod = "0.00";
    t[1].boostingForPeriod = "100.00";
    expect(at("body.tiers", t)).toBe("body.tiers.1");
  });
  it("names a connection exactly when the product waits", () => {
    expect(at("body.programme.2.connection", undefined))
      .toBe("body.programme.2.connection");
  });
  it("refuses a tier holding an unknown action", () => {
    expect(at("body.tiers.0.holds", ["zz"]))
      .toBe("body.tiers.0.holds.0");
  });
  it("refuses a promise in the summary", () => {
    expect(at("body.summary", "We guarantee your orders will double."))
      .toBe("body.summary");
  });
  it("needs a reviewer's note", () => {
    expect(at("envelope.reviews.0.note", undefined))
      .toBe("envelope.reviews.0.note");
  });
  it("is signed by the managing director", () => {
    expect(at("envelope.signOff.by", "account-manager"))
      .toBe("envelope.signOff.by");
  });
  it("records the choice as a tier, or none", () => {
    const ok = withPath(rec, "envelope.clientApproval", { name: "Layla",
      role: "founder", date: "2026-12-13",
      proof: "Tier chosen: none. Email thread" });
    expect(firstIssuePath(MarketingAgencyRecommendation, ok)).toBe("");
    expect(at("envelope.clientApproval", { name: "Layla", role: "founder",
      date: "2026-12-13", proof: "Looks fine" }))
      .toBe("envelope.clientApproval.proof");
  });
});
