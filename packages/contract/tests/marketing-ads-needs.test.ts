import { describe, expect, it } from "vitest";
import {
  ADS_ACCOUNT_MINIMUM_NOTE, ADS_MINIMUMS, ADS_NEEDS,
  ADS_PLATFORM_NAMES, adsBudgetRefusal,
  adsIdentityOf, adsNeedsNote,
  adsNeedsRefusal, adsOffRefusal, parseMarketingAdsForm,
} from "../src/index";

const UUID = "0f8fad5b-d9cb-469f-a165-70867728950e";
const OK = { "snapchat-profile": UUID, "linkedin-page": "107655573",
  "linkedin-admin": "yes", "reddit-pixel": "yes",
  "reddit-profile": "yes", "meta-page": "yes", "tiktok-identity": "yes",
  "x-payment": "yes",
  "youtube-film": "https://youtu.be/dQw4w9WgXcQ", "youtube-own": "yes",
  "youtube-site": "https://bakery.example/" };
const form = (platforms: string[], extra: object = {}) => ({
  platforms: platforms.map((platform) => ({ platform, adAccount: null })),
  goal: "visits", emirates: ["dubai"], languages: ["english"],
  monthlyAdBudgetAed: 9000, tier: null, accounts: OK, ...extra });
const why = (f: unknown) => {
  const r = parseMarketingAdsForm(f);
  return r.ok ? "" : r.why;
};

describe("what a platform needs before a client pays", () => {
  it("asks only the ticked platforms", () => {
    expect(adsNeedsRefusal(["google"], {})).toBeUndefined();
    expect(parseMarketingAdsForm(form(["google"], { accounts: {} })).ok)
      .toBe(true);
    expect(parseMarketingAdsForm(form(["snapchat", "linkedin",
      "reddit"])).ok).toBe(true);
  });
  it("refuses each missing answer in plain words, with where", () => {
    for (const n of ADS_NEEDS) {
      const said = why(form([n.platform],
        { accounts: { ...OK, [n.field]: "" } }));
      expect(said, n.field).toContain(n.help);
      expect(said, n.field).toContain("untick");
    }
  });
  it("refuses a wrong shape or a no", () => {
    for (const [field, bad] of [["snapchat-profile", "abc"],
      ["linkedin-page", "my page"], ["linkedin-admin", "no"],
      ["reddit-pixel", "no"], ["reddit-profile", "maybe"],
    ["meta-page", "no"], ["tiktok-identity", "no"],
      ["x-payment", "no"]] as const) {
      const p = ADS_NEEDS.find((n) => n.field === field)!.platform;
      expect(why(form([p], { accounts: { ...OK, [field]: bad } })), field)
        .toContain("accounts");
    }
    expect(why(form(["linkedin"], { accounts: { ...OK,
      "linkedin-page": "urn:li:organization:107655573" } }))).toBe("");
  });
  it("gives the writer the ids of the ticked platforms only", () => {
    expect(adsIdentityOf(["snapchat", "linkedin", "meta"], OK))
      .toEqual({ snapchat: UUID, linkedin: "107655573" });
    expect(adsIdentityOf(["meta", "tiktok", "x"], OK)).toEqual({});
  });
  it("tells the chat the same questions", () => {
    const note = adsNeedsNote();
    for (const n of ADS_NEEDS) {
      expect(note).toContain(n.ask);
      expect(note).toContain(n.help);
    }
  });
});

describe("the table", () => {
  it("names the page each need and minimum was read from", () => {
    for (const x of [...ADS_NEEDS, ...Object.values(ADS_MINIMUMS)]) {
      // or the platform's own page, read for that figure
      expect(x.source.replace("https://", "")).toMatch(new RegExp(
        "^(docs\\.zernio\\.com/platforms/\\w"
        + "|developers\\.facebook\\.com/documentation/\\w"
        + "|support\\.google\\.com/google-ads/"
        + "|ads\\.tiktok\\.com/help/)"));
    }
  });
  it("asks LinkedIn for either role on the page", () => {
    expect(ADS_NEEDS.find((n) => n.field === "linkedin-admin")!.ask)
      .toContain("administrator or sponsored content poster");
  });
});

describe("the daily minimum", () => {
  it("is TikTok's 50 US dollar campaign floor in dirhams", () => {
    expect(adsBudgetRefusal(2219, ["tiktok"]))
      .toMatch(/TikTok needs at least AED 184 a day.*AED 5520/);
    expect(adsBudgetRefusal(5520, ["tiktok"])).toBeUndefined();
  });
  it("names the minimum and the month it needs", () => {
    // 37 a day for LinkedIn over two platforms: 37 * 30 * 2
    expect(adsBudgetRefusal(2219, ["linkedin", "meta"]))
      .toMatch(/LinkedIn needs at least AED 37 a day.*AED 2220/);
    expect(adsBudgetRefusal(2220, ["linkedin", "meta"])).toBeUndefined();
    expect(adsBudgetRefusal(149, ["snapchat"]))
      .toMatch(/Snapchat needs at least AED 5 a day.*AED 150/);
    expect(adsBudgetRefusal(150, ["snapchat"])).toBeUndefined();
    expect(why(form(["linkedin"], { monthlyAdBudgetAed: 100 })))
      .toMatch(/^budget: LinkedIn/);
  });
});

describe("the name of what we make on Google", () => {
  it("is Google Search: our writer makes no YouTube ad there", () => {
    expect(ADS_PLATFORM_NAMES.google).toBe("Google Search");
    expect(ADS_ACCOUNT_MINIMUM_NOTE).toContain("Google Search");
  });
});

describe("a platform that states no minimum", () => {
  it.each(["google", "x", "reddit"])("%s has no figure in the table, and "
    + "only a budget that leaves it nothing is refused", (p) => {
    expect(ADS_MINIMUMS[p]).toBeUndefined();
    expect(adsBudgetRefusal(1, [p])).toBeUndefined();
    expect(adsBudgetRefusal(1, [p, "x"])).toMatch(/leaves.*nothing/);
    expect(adsBudgetRefusal(2, [p, "x"])).toBeUndefined();
  });
  it("is named to the client with what happens", () => {
    for (const x of ["Facebook and Instagram", "Google", "X", "Reddit",
      "before any ad starts", "raise the budget or untick"]) {
      expect(ADS_ACCOUNT_MINIMUM_NOTE).toContain(x);
    }
  });
  it("takes Meta's stated floor of USD 0.50, rounded up", () => {
    expect(adsBudgetRefusal(59, ["meta"]))
      .toMatch(/needs at least AED 2 a day.*AED 60/);
    expect(adsBudgetRefusal(60, ["meta"])).toBeUndefined();
  });
});

describe("a platform we cannot build on", () => {
  it("is refused by name, switched off one at a time", () => {
    const all = ["meta", "tiktok", "google", "snapchat", "linkedin", "x",
      "reddit"];
    for (const off of all) {
      const built = new Set(all.filter((p) => p !== off));
      expect(adsOffRefusal(all, built), off).toContain("not available");
      expect(adsOffRefusal([off], built), off).toBeTruthy();
      expect(adsOffRefusal([...built], built)).toBeUndefined();
    }
  });
});

describe("no pixel or app fields", () => {
  it("keeps only the instant form as a destination", () => {
    expect(why(form(["meta"], { destination: { kind: "pixel",
      pixelId: "123456", event: "PURCHASE" } }))).toContain("destination");
    expect(why(form(["meta"], { destination: { kind: "app",
      appId: "123456", store: "apple",
      storeUrl: "https://example.test/a" } }))).toContain("destination");
  });
});
