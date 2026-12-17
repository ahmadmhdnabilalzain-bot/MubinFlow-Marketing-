// Round 35, AS2: a profile the business links is looked at once
// ("glance", LEDGER 4ec) before it is "not assessed"; the row says it
// is one look, not insights; a not-assessed platform says who can give.
import { describe, expect, it } from "vitest";
import { MARKETING_LOOKED_HOW, MarketingAssessmentBody } from "../src";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("assessment-website");
const at = (p: string, v: unknown) =>
  firstIssuePath(MarketingAssessmentBody, withPath(good.body, p,
    p === "looked" ? [...good.body.looked, ...(v as object[])] : v));
const n = good.body.looked.length;
const url = "https://www.instagram.com/example_shop/";
const seen = (extra: object = {}) => ({ what: "Instagram profile",
  where: url, how: "glance", when: "2026-12-11",
  glance: { oneLook: true, bio: "Fresh bread daily, Dubai",
    verified: false, followersShown: "12.4K",
    lastPostDate: "2026-12-09", languages: ["en"], ...extra } });

describe("the glance source", () => {
  it("is one of the ways a row was looked at", () => {
    expect(MARKETING_LOOKED_HOW).toContain("glance");
  });
  it("takes a glance row of what the page showed", () => {
    expect(at("looked", [seen()])).toBe("");
  });
  it("refuses a glance row not marked as one look", () => {
    const g = seen();
    (g.glance as any).oneLook = false;
    expect(at("looked", [g])).toBe(`looked.${n}.glance.oneLook`);
  });
  it("refuses a glance row with no glance detail", () => {
    const g: any = seen();
    delete g.glance;
    expect(at("looked", [g])).toBe(`looked.${n}.glance`);
  });
  it("refuses glance detail on a row that is no glance", () => {
    const g: any = seen();
    g.how = "seen";
    expect(at("looked", [g])).toBe(`looked.${n}.glance`);
  });
  it("refuses a glance with an address that is no page", () => {
    const g = seen();
    g.where = "intake";
    expect(at("looked", [g])).toBe(`looked.${n}.where`);
  });
  it("takes a sign-in wall as the whole of what was seen", () => {
    expect(at("looked", [seen({ bio: undefined, verified: undefined,
      followersShown: undefined, lastPostDate: undefined,
      languages: undefined, signInWall: true })])).toBe("");
  });
  it("refuses a glance that saw nothing and met no wall", () => {
    const g: any = seen({ bio: undefined, verified: undefined,
      followersShown: undefined, lastPostDate: undefined,
      languages: undefined });
    expect(at("looked", [g])).toBe(`looked.${n}.glance`);
  });
  it("refuses reach or insights written from a glance", () => {
    const g = seen({ bio: "Reach 90K, impressions 2M" });
    expect(at("looked", [g])).toBe(`looked.${n}.glance.bio`);
  });
});

describe("a platform not assessed", () => {
  const row = (extra: object) => ({ what: "TikTok profile",
    why: "The page showed a sign-in wall.",
    wouldLetItBe: "The client connects the account.", ...extra });
  it("says who can give what is missing", () => {
    expect(at("notAssessed", [row({ area: "tiktok",
      unlockedBy: ["own-connection"] })])).toBe("notAssessed.0.whoCanGive");
    expect(at("notAssessed", [row({ area: "tiktok",
      unlockedBy: ["own-connection"], whoCanGive: "The client's owner" }),
    ])).toBe("");
  });
});
