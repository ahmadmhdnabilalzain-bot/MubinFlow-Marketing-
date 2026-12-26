// CAM-17: the client links their own ad accounts, one connect button
// for each ticked platform, asking for ads, comments and messages only.
import { describe, expect, it } from "vitest";
import type { MarketingAdsForm } from "@payroll/contract";
import { createZernio, fakeZernio, type LinkedAccount }
  from "@payroll/marketing-connect-zernio";
import { adsAccountsPort } from "../src/ads-accounts";

const FORM = { order: "o-1", client: "c-1", savedAt: "2026-12-20",
  platforms: [{ platform: "meta", adAccount: null },
    { platform: "tiktok", adAccount: null }], goal: "enquiries",
  emirates: ["dubai"], languages: ["english"],
  adBudget: { monthlyAed: 6000, paidTo: "platforms" },
  package: { tier: null, price: null } } as unknown as MarketingAdsForm;

const ROWS: LinkedAccount[] = [
  { accountId: "m1", platform: "metaads", username: "bakery",
    profileId: "p1", ads: true },
  { accountId: "ours", platform: "metaads", username: "agency",
    profileId: "p1", ads: true },
  { accountId: "m2", platform: "metaads", username: "other client",
    profileId: "p2", ads: true },
  { accountId: "ig", platform: "instagram", username: "bakery",
    profileId: "p1", ads: false }];

function make(form: MarketingAdsForm | null = FORM) {
  const f = fakeZernio([]);
  const seen: string[] = [];
  const bodies: Record<string, unknown>[] = [];
  const base = createZernio({ apiKey: "k", http: async (r) => {
    seen.push(r.url);
    if (r.body) bodies.push(JSON.parse(r.body));
    if (r.url.includes("/accounts")) {
      return { status: 200, body: { accounts: ROWS } };
    }
    return { status: 201, body: { authUrl: `https://sign-in/?${r.body}` } };
  } });
  const port = adsAccountsPort({ zernio: base,
    form: async () => form ?? undefined,
    profileOf: async () => "p1",
    redirectUrl: (o, p) => `https://app.test/back/${o}/${p}`,
    agencyAccountIds: ["ours"] });
  return { port, seen, f, bodies };
}

describe("the ads accounts door", () => {
  it("gives one button for each ticked platform", async () => {
    const { port } = make();
    const b = await port.buttons("c-1", "o-1");
    expect(b.map((x) => x.platform)).toEqual(["meta", "tiktok"]);
    expect(new Set(b.map((x) => x.url)).size).toBe(2);
  });
  it("asks through the ads connection, never for posting rights",
    async () => {
      const { port, bodies } = make();
      await port.connectUrl("c-1", "o-1", "meta");
      expect(bodies[0]).toMatchObject({ platform: "metaads",
        profileId: "p1" });
      expect(bodies[0]!.scopes).toBeUndefined();
      expect(JSON.stringify(bodies[0])).not.toMatch(/posting/);
    });
  it("asks for no password and sends none", async () => {
    const { port, seen } = make();
    await port.connectUrl("c-1", "o-1", "tiktok");
    expect(seen.join(" ")).not.toMatch(/password|passwd|pwd/i);
  });
  it("refuses a platform the client did not tick", async () => {
    const { port, seen } = make();
    await expect(port.connectUrl("c-1", "o-1", "google"))
      .rejects.toThrow(/not ticked/);
    expect(seen).toEqual([]);
  });
  it("refuses another client's order and a missing form", async () => {
    await expect(make().port.connectUrl("c-2", "o-1", "meta"))
      .rejects.toThrow(/another client/);
    await expect(make(null).port.linked("c-1", "o-1"))
      .rejects.toBeTruthy();
  });
  it("marks an account not the client's own as not owned", async () => {
    const l = await make().port.linked("c-1", "o-1");
    const by = Object.fromEntries(l.map((a) => [a.accountId, a.owned]));
    expect(by).toEqual({ m1: true, ours: false, m2: false });
    expect(l.every((a) => a.platform === "meta")).toBe(true);
  });
});

describe("the Zernio ad account behind a linked account", () => {
  const two = [{ id: "z1", platform: "facebook", platformAdAccountId:
    "act_111", currency: "AED" }, { id: "z2", platform: "facebook",
    platformAdAccountId: "act_222", currency: "AED" }];
  const over = (form: MarketingAdsForm, list: typeof two) => {
    const zernio = { connect: async () => "u",
      accounts: async () => ROWS,
      adAccounts: async (_p: string, platform: string) =>
        list.filter((x) => x.platform === platform) };
    return adsAccountsPort({ zernio, form: async () => form,
      profileOf: async () => "p1", redirectUrl: () => "https://x/",
      agencyAccountIds: ["ours"] });
  };
  const named = (adAccount: string | null) => ({ ...FORM, platforms: [{
    platform: "meta", adAccount }] }) as unknown as MarketingAdsForm;
  it("is the only one the profile reaches", async () => {
    const l = await over(named(null), [two[0]!]).linked("c-1", "o-1");
    expect(l.find((x) => x.accountId === "m1")!.adAccountId).toBe("z1");
  });
  it("is the one the form names, among several", async () => {
    const l = await over(named("act_222"), two).linked("c-1", "o-1");
    expect(l.find((x) => x.accountId === "m1")!.adAccountId).toBe("z2");
  });
  it("is none with several and none named: never a guess", async () => {
    const l = await over(named(null), two).linked("c-1", "o-1");
    expect(l.find((x) => x.accountId === "m1")!.adAccountId)
      .toBeUndefined();
  });
  it("is none for an account that is not the client's own", async () => {
    const l = await over(named(null), [two[0]!]).linked("c-1", "o-1");
    expect(l.find((x) => x.accountId === "ours")!.adAccountId)
      .toBeUndefined();
  });
});

describe("a Google Ads account buys YouTube ads too", () => {
  it("is offered to both, with the account each form line names",
    async () => {
      const zernio = { connect: async () => "u",
        accounts: async () => [{ accountId: "g1", platform: "googleads",
          username: "bakery", profileId: "p1", ads: true }],
        adAccounts: async (_p: string, platform: string) =>
          platform === "google" ? [{ id: "z9", platform: "google",
            platformAdAccountId: "1234567890", currency: "AED" }] : [] };
      const form = { ...FORM, platforms: [
        { platform: "youtube", adAccount: "1234567890" }] };
      const l = await adsAccountsPort({ zernio, profileOf: async () => "p1",
        form: async () => form as unknown as MarketingAdsForm,
        redirectUrl: () => "https://x/" }).linked("c-1", "o-1");
      expect(l.map((x) => [x.platform, x.adAccountId]))
        .toEqual([["google", "z9"], ["youtube", "z9"]]);
    });
});
