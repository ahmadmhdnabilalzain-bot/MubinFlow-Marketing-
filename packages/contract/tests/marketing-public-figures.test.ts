import { describe, expect, it } from "vitest";
import {
  MarketingPublicAccount, MarketingPublicPost, MarketingPublicReadInput,
  marketingPublicAccountKey, marketingPublicPostKey,
} from "../src";

const source = { kind: "provider", providerData: "scripted" } as const;
const account = { platform: "instagram", handle: "rich.cafe",
  address: "https://www.instagram.com/rich.cafe/", followers: 12000,
  following: 300, postCount: 450, verified: true,
  readAt: "2026-12-06T09:00:00.000Z", source, notRead: [] };
const post = { platform: "instagram", handle: "rich.cafe", id: "p1",
  address: "https://www.instagram.com/p/p1/", kind: "reel",
  postedAt: "2026-11-20T10:00:00.000Z", likes: 5,
  readAt: "2026-12-06T09:00:00.000Z", source };

describe("MarketingPublicAccount", () => {
  it("takes a whole account", () => {
    expect(MarketingPublicAccount.safeParse(account).success).toBe(true);
  });
  it("needs an absent figure named in notRead, never nought", () => {
    const { following: _f, ...rest } = account;
    expect(MarketingPublicAccount.safeParse(rest).success).toBe(false);
    expect(MarketingPublicAccount.safeParse({ ...rest, notRead: [{
      what: "following", why: "the account hides it" }] }).success)
      .toBe(true);
  });
  it("refuses a figure both given and named not read", () => {
    expect(MarketingPublicAccount.safeParse({ ...account, notRead: [{
      what: "followers", why: "x" }] }).success).toBe(false);
  });
  it("names a provider with `provider` and only then", () => {
    const bad = { kind: "youtube-data", providerData: "x" };
    expect(MarketingPublicAccount.safeParse({ ...account,
      source: bad }).success).toBe(false);
    expect(MarketingPublicAccount.safeParse({ ...account,
      source: { kind: "provider" } }).success).toBe(false);
    expect(MarketingPublicAccount.safeParse({ ...account,
      source: { kind: "youtube-data" } }).success).toBe(true);
  });
  it("refuses an address that is not https, and extra fields", () => {
    for (const x of [{ address: "http://a.example/" },
      { address: "javascript:alert(1)" }, { extra: 1 },
      { followers: -1 }, { followers: 1.5 }, { handle: "A/B" }]) {
      expect(MarketingPublicAccount.safeParse({ ...account, ...x })
        .success).toBe(false);
    }
  });
  it("keys a reading by platform, handle and day", () => {
    expect(marketingPublicAccountKey(account as never))
      .toBe("instagram/rich.cafe/2026-12-06");
  });
});

describe("MarketingPublicPost", () => {
  it("takes a post with only the figures given", () => {
    expect(MarketingPublicPost.safeParse(post).success).toBe(true);
    expect(MarketingPublicPost.safeParse({ ...post, kind: "film" })
      .success).toBe(false);
    expect(MarketingPublicPost.safeParse({ ...post, id: "a/b" })
      .success).toBe(false);
    expect(marketingPublicPostKey(post as never))
      .toBe("instagram/rich.cafe/p1/2026-12-06");
  });
});

describe("MarketingPublicReadInput", () => {
  const ok = { client: "demo-bakery", platform: "instagram",
    handle: "@Rich.Cafe" };
  it("lower-cases a handle and drops its @", () => {
    const r = MarketingPublicReadInput.parse({ ...ok, what: "account" });
    expect(r.handle).toBe("rich.cafe");
  });
  it("each question carries what it needs and nothing else", () => {
    const yes = [{ what: "account" },
      { what: "posts", since: "2026-11-01", max: 20 },
      { what: "measures", since: "2026-11-01" },
      { what: "measures", since: "2026-11-01", until: "2026-11-28" }];
    const no = [{ what: "account", since: "2026-11-01" },
      { what: "posts", since: "2026-11-01" }, { what: "posts", max: 5 },
      { what: "posts", since: "2026-11-01", max: 101 },
      { what: "measures" }, { what: "measures", since: "2026-11-01",
        max: 5 },
      { what: "measures", since: "2026-11-09", until: "2026-11-01" },
      { what: "followers" }];
    for (const x of yes) {
      expect(MarketingPublicReadInput.safeParse({ ...ok, ...x }).success)
        .toBe(true);
    }
    for (const x of no) {
      expect(MarketingPublicReadInput.safeParse({ ...ok, ...x }).success)
        .toBe(false);
    }
  });
  it("names neither the caller nor a time", () => {
    expect(MarketingPublicReadInput.safeParse({ ...ok, what: "account",
      agent: "x" }).success).toBe(false);
  });
});
