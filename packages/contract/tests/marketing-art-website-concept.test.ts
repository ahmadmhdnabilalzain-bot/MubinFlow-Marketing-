import { describe, expect, it } from "vitest";
import {
  MarketingWebsiteConcept,
} from "../src/marketing-art-website-concept";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("website-concept");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingWebsiteConcept, withPath(good, p, v));

describe("website-concept", () => {
  it("accepts the pack's example", () => {
    const r = MarketingWebsiteConcept.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["seven concepts written", "body.landingConcepts",
      good.body.landingConcepts.slice(0, 7).concat([]),
      "body.landingConcepts"],
    ["two approved concepts with one device",
      "body.landingConcepts.1.device", "a thread of light",
      "body.landingConcepts.1.device"],
    ["two approved concepts with one composition",
      "body.landingConcepts.2.composition", "a low wide line",
      "body.landingConcepts.2.composition"],
    ["an approved concept that failed its sector check",
      "body.landingConcepts.0.sectorCheck.passed", false,
      "body.landingConcepts.0.status"],
    ["an approved concept that is not fit",
      "body.landingConcepts.1.fit", "not fit",
      "body.landingConcepts.1.status"],
    ["a comment still open on an approved concept",
      "body.conceptComments.0.status", "open",
      "body.landingConcepts.0.status"],
    ["a comment answered with no answer",
      "body.conceptComments.1.answer", undefined,
      "body.conceptComments.1.answer"],
    ["a rejected concept with no reason",
      "body.landingConcepts.5.rejectedWhy", undefined,
      "body.landingConcepts.5.rejectedWhy"],
    ["a concept that cites no strategy", "body.sourcesRead",
      good.body.sourcesRead.slice(1), "body.sourcesRead"],
    ["a go on a set other than the five approved", "body.clientGo.set",
      ["bean-path", "drum-glow", "quoz-map", "cup-layers", "roast-clock"],
      "body.clientGo.set"],
    ["a concept changed after the go",
      "body.landingConcepts.0.promptData", "a different prompt",
      "body.clientGo.fingerprint"],
    ["a go given by the agency", "body.clientGo.by.role",
      "creative-director", "body.clientGo.by.role"],
    ["lessons shown that are not listed", "body.lessonsShown",
      undefined, "body.lessonsShown"],
    ["a software business with no product-led concept",
      "body.business.software", true, "body.landingConcepts"],
    ["a missing big idea", "body.theIdea.bigIdea", undefined, undefined],
    ["a colour that is not HEX", "body.lookAndMotion.colourUse.0.hex",
      "brown", undefined],
    ["a page language that is not listed", "body.pageMap.0.languages",
      ["fr"], "body.pageMap.0.languages.0"],
  ] as [string, string, unknown, string | undefined][])(
    "rejects %s, at its path", (_n, p, value, at) => {
    expect(path(p, value)).toBe(at ?? p);
  });
});

describe("the product-led floor of a software business", () => {
  const led = (n: number) => {
    let doc = withPath(good, "body.business.software", true);
    for (let i = 0; i < n; i++) {
      doc = withPath(doc, `body.landingConcepts.${i}.product`,
        { led: true, screens: "placed-in-code", sampleDataLabelled: true });
    }
    return doc;
  };
  it("is met with three of the five", () => {
    expect(MarketingWebsiteConcept.safeParse(led(3)).success).toBe(true);
  });
  it("is not met with two", () => {
    expect(firstIssuePath(MarketingWebsiteConcept, led(2)))
      .toBe("body.landingConcepts");
  });
  it("needs the screen placed, and sample data labelled", () => {
    const bad = withPath(led(3), "body.landingConcepts.0.product",
      { led: true, screens: "none", sampleDataLabelled: true });
    expect(firstIssuePath(MarketingWebsiteConcept, bad))
      .toBe("body.landingConcepts.0.product");
    const bad2 = withPath(led(3), "body.landingConcepts.0.product",
      { led: true, screens: "placed-by-edit", sampleDataLabelled: false });
    expect(firstIssuePath(MarketingWebsiteConcept, bad2))
      .toBe("body.landingConcepts.0.product");
  });
});

describe("the client's go on the five (LEDGER 4ld)", () => {
  it("is needed once the concept is signed off", () => {
    const bare = structuredClone(good) as Record<string, any>;
    delete bare.body.clientGo;
    expect(firstIssuePath(MarketingWebsiteConcept, bare))
      .toBe("body.clientGo");
    bare.envelope.status = "in-review";
    delete bare.envelope.signOff;
    expect(MarketingWebsiteConcept.safeParse(bare).success).toBe(true);
  });
  it("lets the client drop a concept, kept with its reason", () => {
    const dropped = withPath(withPath(good,
      "body.landingConcepts.5.status", "dropped"),
    "body.landingConcepts.5.rejectedWhy", "The client does not like it.");
    expect(MarketingWebsiteConcept.safeParse(dropped).success).toBe(true);
    const noReason = withPath(good, "body.landingConcepts.5.rejectedWhy",
      undefined);
    expect(firstIssuePath(MarketingWebsiteConcept, noReason))
      .toBe("body.landingConcepts.5.rejectedWhy");
  });
});
