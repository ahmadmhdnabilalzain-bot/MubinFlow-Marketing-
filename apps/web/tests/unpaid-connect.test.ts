// LEDGER 5dq, 5dw: accounts are connected after payment. Before it, no
// sign-in page asks a platform or the connector for anything.
import { NextRequest } from "next/server";
import { prerender } from "react-dom/static";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { POSTING, SIGNED } from "../src/lib/platforms";

const w = vi.hoisted(() => ({ orders: [] as { id: string;
  state: string }[], address: 0, buttons: 0 }));
vi.mock("next-intl/server", () => ({ getLocale: async () => "en",
  getTranslations: async () => (k: string) => `[${k}]` }));
vi.mock("../src/server/seat", () => ({ CONNECT_COOKIE: "c",
  requireClientPerson: async () => ({ client: "demo-bakery",
    session: "s", signer: { name: "Noor" } }) }));
vi.mock("../src/server/data/mine-money", () => ({ moneyOf: async () =>
  ({ ok: true, value: { orders: w.orders, invoices: [] } }) }));
vi.mock("../src/server/data/mine-setup", () => ({ setupOf: async () =>
  ({ ok: true, value: { links: [{ platform: "instagram",
    url: "https://www.instagram.com/demobakery/" }] } }) }));
vi.mock("../src/server/host", () => ({
  config: () => ({ origin: "https://app.test" }),
  kit: async () => ({ prod: {}, connect: { why: () => "off",
    returnId: () => "meta", address: async () => { w.address += 1;
      return { ok: true, url: "https://platform.example/auth" }; } } }) }));
vi.mock("../src/server/load", () => ({ loadServer: async () => ({
  ADS_WIRED_DOORS: {}, adsAccountsOver: async () => ({
    buttons: async () => { w.buttons += 1; return [{ platform: "google",
      url: "https://connector.example/auth" }]; } }) }) }));

const req = (p: string) => new NextRequest(`https://app.test${p}`);
async function posting() {
  const { GET } = await import("../src/app/client/connect/[id]/go/route");
  return GET(req("/client/connect/instagram/go"),
    { params: Promise.resolve({ id: "instagram" }) });
}
async function tiktokAds() {
  const { GET } = await import(
    "../src/app/client/connect/tiktok-ads-account/go/route");
  return GET(req("/client/connect/tiktok-ads-account/go?advertiser=1"));
}
async function adsPage() {
  const { default: P } = await import(
    "../src/app/client/connect/[id]/page");
  const el = await P({ params: Promise.resolve({ id: "google" }),
    searchParams: Promise.resolve({ order: "o1" }) });
  const { prelude } = await prerender(el as never);
  return new Response(prelude).text();
}

beforeEach(() => { w.address = 0; w.buttons = 0;
  w.orders = [{ id: "o1", state: "pending" }]; });

describe("an unpaid client", () => {
  it("is sent to no platform sign-in", async () => {
    for (const r of [await posting(), await tiktokAds()]) {
      expect(r.headers.get("location")).not.toContain("platform.example");
    }
    expect(w.address).toBe(0);
  });
  it("gets no ads button, and the connector is not asked", async () => {
    const html = await adsPage();
    expect(html).toContain("[afterPayment]");
    expect(html).not.toContain("connector.example");
    expect(w.buttons).toBe(0);
  });
  it("is not let in by another order's payment", async () => {
    w.orders.push({ id: "o2", state: "paid" });
    expect(await adsPage()).toContain("[afterPayment]");
    expect(w.buttons).toBe(0);
  });
});

// one case a connector: a platform added to the table is tried too
describe("each platform's sign-in, unpaid", () => {
  it.each([...POSTING, ...SIGNED])("%s: nothing is asked", async (id) => {
    const { GET } = await import("../src/app/client/connect/[id]/go/route");
    const r = await GET(req(`/client/connect/${id}/go`),
      { params: Promise.resolve({ id }) });
    expect(r.headers.get("location"))
      .toMatch(new RegExp(`^https://app.test.*/client/connect/${id}$`));
    expect(w.address).toBe(0);
  });
});

describe("a paid client", () => {
  beforeEach(() => { w.orders = [{ id: "o1", state: "paid" }]; });
  it("goes to the platform", async () => {
    expect((await posting()).headers.get("location"))
      .toContain("platform.example");
    expect((await tiktokAds()).headers.get("location"))
      .toContain("platform.example");
  });
  it("gets the ads button", async () => {
    expect(await adsPage()).toContain("connector.example");
  });
});
