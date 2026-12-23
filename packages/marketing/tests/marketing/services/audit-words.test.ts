// Audit: what code reads in people's words, Arabic and English.
import { describe, expect, it } from "vitest";
import { marketingMakeLead }
  from "../../../src/marketing/services/lead-make";
import { marketingRuleRefusal }
  from "../../../src/marketing/services/lesson-match";
import { marketingResultTraitRefusal }
  from "../../../src/marketing/services/result-lessons-guards";
import { marketingResultEvidence }
  from "../../../src/marketing/services/result-lessons";

const lead = (text: string, more = {}) => marketingMakeLead({
  client: "c1", channel: "instagram", kind: "comment", ref: "r1",
  at: "2026-12-10T08:00:00Z", text, basis: "consent-given", ...more });

describe("a lead's phone number", () => {
  it("is read in Arabic digits", () => {
    const r = lead("اتصلوا بي ٠٥٠١٢٣٤٥٦٧", { kind: "message" });
    expect(r.ok && r.lead.phone).toBe("0501234567");
    expect(r.ok && r.lead.note).toBe("اتصلوا بي ٠٥٠١٢٣٤٥٦٧");
  });
  it("is never a date", () => {
    expect(lead("Are you open on 23-12-2026?", { handle: "sample" }))
      .toMatchObject({ ok: false, code: "no-consent-basis" });
    const r = lead("On 2026-12-23 call 050 123 4567");
    expect(r.ok && r.lead.phone).toBe("050 123 4567");
  });
});

describe("a lesson's rule holds no sum of money", () => {
  it("in Arabic either", () => {
    expect(marketingRuleRefusal("Do offer it at ٥٠٠ درهم.", "c1"))
      .toBe("a rule holds no sum of money");
  });
});

describe("result traits and the owner's rules", () => {
  const value = (v: string) => marketingResultTraitRefusal({
    dimension: "topic", value: v } as never);
  it("an about-us page is no other country", () => {
    expect(value("about-us")).toBeNull();
    expect(value("us-thanksgiving")).not.toBeNull();
    expect(value("us-market")).not.toBeNull();
  });
  it("a long sector never cuts the season off the evidence", () => {
    const line = marketingResultEvidence({ channel: "instagram",
      dimension: "hookStyle", value: "question-led-opening",
      direction: "win", posts: 12, impressions: 250_000, lift: 1.42,
      season: "national-day" } as never,
    "food and beverage restaurants cafes and catering services");
    expect(line.length).toBeLessThanOrEqual(160);
    expect(line.endsWith(" season=national-day")).toBe(true);
  });
});
