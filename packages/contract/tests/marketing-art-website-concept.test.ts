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
    ["a missing big idea", "body.theIdea.bigIdea", undefined, undefined],
    ["a colour that is not HEX", "body.lookAndMotion.colourUse.0.hex",
      "brown", undefined],
    ["a page language that is not listed", "body.pageMap.0.languages",
      ["fr"], "body.pageMap.0.languages.0"],
  ] as [string, string, string | string[] | undefined,
    string | undefined][])("rejects %s, at its path", (_n, p, value, at) => {
    expect(path(p, value)).toBe(at ?? p);
  });
});
