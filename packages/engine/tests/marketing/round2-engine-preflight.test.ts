import { describe, expect, it } from "vitest";
import {
  marketingPreflightClaims, marketingPreflightConsent,
  marketingPreflightEndorsement, marketingPreflightPolicy,
} from "../../src/marketing";

const today = "2026-12-23";
type R = { outcome: string; findings: { rule: string; reason: string }[] };
const rules = (r: unknown) => (r as R).findings.map((f) => f.rule);
const outcome = (r: unknown) => (r as R).outcome;
const permit = { number: "AP-1", expiresOn: "2027-03-01" };
const post = (text: string, extra: object = {}) =>
  marketingPreflightEndorsement({ text, today, return: "paid", permit,
    ...extra });

describe("round 2: a paid disclosure is a plain statement", () => {
  it("sends a doubtful word to the blind reader", () => {
    for (const text of ["A gift for you, loved it", "Winter promotion",
      "هدية مميزة من المقهى", "بالتعاون مع المقهى", "Gifted by the cafe"]) {
      expect([text, outcome(post(text))]).toEqual([text, "read"]);
    }
  });
  it("takes a gifted statement for a gifted return", () => {
    expect(outcome(post("Gifted by the cafe", { return: "gifted" })))
      .toBe("pass");
  });
  it("reads a disclosure that is not in the post's language", () => {
    expect(outcome(post("قهوة رائعة جدا في المقهى الجديد #ad")))
      .toBe("read");
    expect(outcome(post("The new coffee place is lovely, إعلان")))
      .toBe("read");
    expect(outcome(post("إعلان: قهوة رائعة في المقهى"))).toBe("pass");
    expect(outcome(post("Paid promotion: lovely coffee"))).toBe("pass");
  });
  it("never passes a denied disclosure", () => {
    expect(outcome(post("This is not an ad, just coffee"))).toBe("read");
    expect(outcome(post("هذا ليس إعلان، قهوة رائعة"))).toBe("read");
  });
});

describe("round 2: evidence clears only its own claim", () => {
  const ev = (wording: string, topic = "superlative") => [{ wording,
    topic, source: "survey", checkedBy: "Sam", expiresOn: "2027-06-01" }];
  const run = (text: string, evidence: object[]) =>
    outcome(marketingPreflightClaims({ text, today, evidence }));

  it("holds another thing, scope or figure", () => {
    const e = ev("best coffee in Dubai");
    expect(run("We have the best service in Dubai", e)).toBe("hold");
    expect(run("The best coffee in the world", e)).toBe("hold");
    expect(run("Our coffee is the best, and the best cakes", e))
      .toBe("hold");
    expect(run("The best, coffee or not, in town", ev("best"))).toBe("hold");
    expect(run("98% of customers agree",
      ev("89% of customers agree", "number"))).toBe("hold");
  });
  it("clears the claim it is about", () => {
    const e = ev("best coffee in Dubai");
    expect(run("Come try the best coffee in Dubai today!", e)).toBe("pass");
    expect(run("Freshly roasted, the best coffee in Dubai.", e))
      .toBe("pass");
    expect(run("98% of customers agree.",
      ev("98 percent of customers agree", "number"))).toBe("pass");
    expect(run("أفضل قهوة في دبي", ev("أفضل قهوة في دبي"))).toBe("pass");
  });
});

describe("round 2: a complete consent record", () => {
  const record = { identity: "a@b.ae", capturedOn: "2026-10-01",
    source: "counter form", channel: "email" };
  const send = (basis: string, r: object) => marketingPreflightConsent({
    today, channel: "email", basis, record: r, withdrawnRemoved: true,
    unsubscribeInPiece: true });

  it("does not hold a customer or an event contact", () => {
    for (const basis of ["existing-customer", "event-scan"]) {
      expect(outcome(send(basis, record))).toBe("pass");
    }
  });
  it("names what an incomplete record lacks", () => {
    for (const [key, word] of [["identity", "who"], ["capturedOn", "when"],
      ["source", "how"], ["channel", "which channel"]] as const) {
      const r = send("existing-customer", { ...record, [key]: undefined });
      expect(outcome(r)).toBe("hold");
      expect((r as R).findings[0]!.reason).toContain(word);
    }
  });
  it("holds consent given for another channel", () => {
    expect(rules(send("event-scan", { ...record, channel: "sms" })))
      .toContain("consent-other-channel");
    expect(rules(send("opt-in", { ...record, wording: "w",
      channel: "sms" }))).toContain("consent-other-channel");
  });
});

describe("round 2: approval only where the data lists it", () => {
  const run = (sector: string) => marketingPreflightPolicy({
    text: "Book today", today, declaredSectors: [sector] });

  it("asks nothing of retail and other listed sectors", () => {
    for (const s of ["retail", "automotive", "beauty-salons"]) {
      expect([s, outcome(run(s))]).toEqual([s, "pass"]);
    }
  });
  it("asks approval of a listed sector by any of its names", () => {
    for (const s of ["health", "property", "food-drink", "finance"]) {
      expect([s, rules(run(s))]).toEqual([s, ["approval-missing"]]);
    }
    const a = { sector: "real-estate", authority: "RERA", ref: "R-9" };
    expect(outcome(marketingPreflightPolicy({ text: "Villa for sale", today,
      declaredSectors: ["property"], approvals: [a] }))).toBe("pass");
  });
  it("sends an unknown sector to a person, with the reason", () => {
    const r = run("space-mining");
    expect(outcome(r)).toBe("hold");
    expect(rules(r)).toEqual(["sector-unknown"]);
    expect((r as R).findings[0]!.reason).toContain("space-mining");
    expect((r as R).findings[0]!.reason).toContain("person");
  });
  it("holds a declared banned sector as banned", () => {
    expect(rules(run("alcohol"))).toEqual(["banned-sector"]);
  });
});
