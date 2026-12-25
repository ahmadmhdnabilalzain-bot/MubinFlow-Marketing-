// REVIEW: the ads connect page promises to read comments and to answer
// messages only where the platform has that door (REPLY_DOORS).
import { prerender } from "react-dom/static";
import { describe, expect, it, vi } from "vitest";
import { ADS_PLATFORMS } from "@payroll/contract";
import { REPLY_DOORS } from "@payroll/marketing-worker-service";

vi.mock("next-intl/server", () => ({ getLocale: async () => "en",
  getTranslations: async () => (k: string) => `[${k}]` }));
vi.mock("../src/server/seat", () => ({ requireClientPerson: async () =>
  ({ client: "demo-bakery", signer: { name: "Noor" } }) }));
vi.mock("../src/server/host", () => ({ kit: async () => ({ prod: {},
  connect: { why: () => "off" } }) }));
vi.mock("../src/server/load", () => ({ loadServer: async () => ({
  adsAccountsOver: async () => ({ buttons: async () => ADS_PLATFORMS.map(
    (platform) => ({ platform, url: `https://x.example/${platform}` })) }),
}) }));

const page = async (id: string) => {
  const { default: P } = await import(
    "../src/app/client/connect/[id]/page");
  const el = await P({ params: Promise.resolve({ id }),
    searchParams: Promise.resolve({ order: "o1" }) });
  const { prelude } = await prerender(el as never);
  return new Response(prelude).text();
};

describe("the rights an ads connect page names", () => {
  it.each(ADS_PLATFORMS)("%s: only the doors it has", async (id) => {
    const html = await page(id);
    expect(html).toContain("[adsRightAds]");
    expect(html.includes("[adsRightReads]")).toBe(REPLY_DOORS[id].comment);
    expect(html.includes("[adsRightMessages]"))
      .toBe(REPLY_DOORS[id].message);
  });
});
