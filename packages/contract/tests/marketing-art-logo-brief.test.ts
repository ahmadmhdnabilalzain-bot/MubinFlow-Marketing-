import { describe, expect, it } from "vitest";
import { MarketingLogoBrief } from "../src/marketing-art-logo-brief";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("logo-brief");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingLogoBrief, withPath(good, p, v));

describe("logo-brief", () => {
  it("accepts the pack's example", () => {
    const r = MarketingLogoBrief.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a use that is not listed", "body.uses.0.use", "billboard"],
    ["a removed use", "body.uses.0.use", "signage"],
    ["one dated source, not two", "body.arabic.attested.0.sources",
      [good.body.arabic.attested[0].sources[0]]],
    ["a source with a vague date", "body.arabic.attested.0.sources.0.date",
      "last year"],
    ["a trade mark search by us", "body.tradeMark.searchedBy", "agency"],
    ["a clearance claim", "body.tradeMark.note",
      "The mark is unique. Not legal advice."],
    ["a note that is not marked legal advice", "body.tradeMark.note",
      "The client searches the register."],
    ["a colour not owned by the client or none", "body.colours.0.ownedBy",
      "agency"],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it.each([
    ["five reference marks", "body.references",
      Array.from({ length: 5 }, () => good.body.references[0])],
  ])("takes %s: no limit (4za)", (_n, p, value) => {
    expect(path(p, value)).toBe("");
  });
  it("an Arabic name needs its attested usage", () => {
    const broken = withPath(good, "body.arabic",
      { notApplicable: "no Arabic" });
    expect(firstIssuePath(MarketingLogoBrief, broken)).toBe("body.arabic");
  });
});
