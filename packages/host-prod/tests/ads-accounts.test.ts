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
  const base = createZernio({ apiKey: "k", http: async (r) => {
    seen.push(r.url);
    if (r.url.includes("/accounts")) {
      return { status: 200, body: { accounts: ROWS } };
    }
    return { status: 200, body: { authUrl: `https://sign-in/?${r.url}` } };
  } });
  const port = adsAccountsPort({ zernio: base,
    form: async () => form ?? undefined,
    profileOf: async () => "p1",
    redirectUrl: (o, p) => `https://app.test/back/${o}/${p}`,
    agencyAccountIds: ["ours"] });
  return { port, seen, f };
}

describe("the ads accounts door", () => {
  it("gives one button for each ticked platform", async () => {
    const { port } = make();
    const b = await port.buttons("c-1", "o-1");
    expect(b.map((x) => x.platform)).toEqual(["meta", "tiktok"]);
    expect(new Set(b.map((x) => x.url)).size).toBe(2);
  });
  it("asks for ads, comments and messages, never posting", async () => {
    const { port, seen } = make();
    await port.connectUrl("c-1", "o-1", "meta");
    const q = new URL(seen[0]!).searchParams;
    expect(q.get("scopes")).toBe("ads,comments,messaging");
    expect(q.get("profileId")).toBe("p1");
    expect(seen[0]).toContain("/connect/facebook/ads?");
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
