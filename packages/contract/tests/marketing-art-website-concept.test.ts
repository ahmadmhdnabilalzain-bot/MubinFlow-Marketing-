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
    ["a client job that shows its concepts to the client",
      "body.conceptReview.shownToClient", true,
      "body.conceptReview.shownToClient"],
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

const FP = "14c6852179817b";
const own = (go: object | undefined) => withPath(good, "body.conceptReview",
  { job: "agency-only", ...(go ? { ownerGo: go } : {}) });
const go = (o: object = {}) => ({ sheet: "sheets/five.pdf",
  set: ["bean-path", "drum-glow", "quoz-map", "cup-layers", "sack-skyline"],
  fingerprint: FP, by: { name: "The owner", role: "owner" },
  date: "2026-12-19", ...o });

describe("who sees the five concepts (LEDGER 4ld)", () => {
  it("our own site: the owner's go is on the five, and a go is needed", () => {
    expect(MarketingWebsiteConcept.safeParse(own(go())).success).toBe(true);
    expect(firstIssuePath(MarketingWebsiteConcept, own(undefined)))
      .toBe("body.conceptReview");
  });
  it("our own site: a go on another set is refused", () => {
    expect(firstIssuePath(MarketingWebsiteConcept, own(go({ set: ["bean-path",
      "drum-glow", "quoz-map", "cup-layers", "roast-clock"] }))))
      .toBe("body.conceptReview.ownerGo.set");
  });
  it("our own site: a concept changed after the go needs a new go", () => {
    const changed = withPath(own(go()), "body.landingConcepts.0.promptData",
      "a different prompt");
    expect(firstIssuePath(MarketingWebsiteConcept, changed))
      .toBe("body.conceptReview.ownerGo.fingerprint");
  });
  it("only the owner gives the go", () => {
    expect(firstIssuePath(MarketingWebsiteConcept, own(go({ by: { name: "x",
      role: "client" } })))).toBe("body.conceptReview.ownerGo.by.role");
  });
  it("a client job needs no go and shows nothing to the client", () => {
    expect(MarketingWebsiteConcept.safeParse(good).success).toBe(true);
    expect(good.body.conceptReview).toEqual({ job: "client",
      shownToClient: false });
  });
  it("a client job records no go and no client comment on concepts", () => {
    const go = withPath(good, "body.conceptReview", { job: "client",
      shownToClient: false, ownerGo: { sheet: "s", set: [], fingerprint: "x",
        by: { name: "n", role: "client" }, date: "2026-12-19" } });
    expect(firstIssuePath(MarketingWebsiteConcept, go)).toBeTruthy();
    const comment = withPath(good, "body.conceptComments.0.by", "client");
    expect(firstIssuePath(MarketingWebsiteConcept, comment))
      .toBe("body.conceptComments.0.by");
  });
  it("lets the owner drop a concept, kept with its reason", () => {
    const dropped = withPath(withPath(good,
      "body.landingConcepts.5.status", "dropped"),
    "body.landingConcepts.5.rejectedWhy", "The owner does not like it.");
    expect(MarketingWebsiteConcept.safeParse(dropped).success).toBe(true);
    const noReason = withPath(good, "body.landingConcepts.5.rejectedWhy",
      undefined);
    expect(firstIssuePath(MarketingWebsiteConcept, noReason))
      .toBe("body.landingConcepts.5.rejectedWhy");
  });
});
