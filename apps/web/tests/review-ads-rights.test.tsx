// REVIEW: the ads connect page names the platform, and promises to read
// comments and answer messages only where a reply door is wired.
import { prerender } from "react-dom/static";
import { describe, expect, it, vi } from "vitest";
import { ADS_PLATFORM_NAMES, ADS_PLATFORMS } from "@payroll/contract";
import { REPLY_DOORS } from "@payroll/marketing-worker-service";

const wired = vi.hoisted(() => ({ doors: {} as Record<string, object> }));
// a paid client (the unpaid one is unpaid-connect.test)
vi.mock("../src/server/paid-connect", () => ({
  mayConnect: async () => true }));
vi.mock("next-intl/server", () => ({ getLocale: async () => "en",
  getTranslations: async () => (k: string, v?: { p?: string }) =>
    `[${k}${v?.p ? `:${v.p}` : ""}]` }));
vi.mock("../src/server/seat", () => ({ requireClientPerson: async () =>
  ({ client: "demo-bakery", signer: { name: "Noor" } }) }));
vi.mock("../src/server/host", () => ({ kit: async () => ({ prod: {},
  connect: { why: () => "off" } }) }));
vi.mock("../src/server/load", () => ({ loadServer: async () => ({
  ADS_WIRED_DOORS: wired.doors,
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
  it.each(ADS_PLATFORMS)("%s: its name, never its id", async (id) => {
    const html = await page(id);
    const name = ADS_PLATFORM_NAMES[id];
    expect(html).toContain(`[title:${name}]`);
    expect(html).toContain(`[agree:${name}]`);
    expect(html).toContain("may ask for more");
  });
  it.each(ADS_PLATFORMS)("%s: no door wired, no reply right", async (id) => {
    const html = await page(id);
    expect(html).toContain("[adsRightAds]");
    expect(html).toContain("[adsRightFigures]");
    expect(html).not.toContain("[adsRightReads]");
    expect(html).not.toContain("[adsRightMessages]");
  });
  it.each(ADS_PLATFORMS)("%s: a wired door names its own", async (id) => {
    wired.doors[id] = {};
    const html = await page(id);
    expect(html.includes("[adsRightReads]")).toBe(REPLY_DOORS[id].comment);
    expect(html.includes("[adsRightMessages]"))
      .toBe(REPLY_DOORS[id].message);
    delete wired.doors[id];
  });
});
