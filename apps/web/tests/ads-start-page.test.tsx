// The ads order form as a client sees it: a platform we cannot build on
// is not offered, the questions a platform needs sit with that platform
// and show only when it is ticked, and nothing asks for a pixel or app.
import { prerender } from "react-dom/static";
import { describe, expect, it, vi } from "vitest";
import { ADS_MINIMUMS, ADS_NEEDS } from "@payroll/contract";

const now = vi.hoisted(() => ({ lang: "en", ready: [] as string[] }));
vi.mock("next-intl/server", () => ({
  getLocale: async () => now.lang,
  getTranslations: async () => (k: string) => k }));
vi.mock("../src/server/seat", () => ({
  requireSeat: async () => ({ client: "demo-bakery" }) }));
vi.mock("../src/server/ads-builders", () => ({
  adsBuilders: async () => new Set(now.ready) }));
vi.mock("../src/app/start/ads/actions", () => ({
  saveAdsForm: async () => undefined }));

async function page(ready: string[], lang = "en") {
  now.ready = ready; now.lang = lang;
  const { default: AdsForm } = await import("../src/app/start/ads/page");
  const r = await prerender(await AdsForm({
    searchParams: Promise.resolve({ order: "o-1" }) }) as never);
  return new Response(r.prelude).text();
}
const box = (html: string, p: string) => html.match(
  new RegExp(`<input[^>]*name="platform"[^>]*value="${p}"[^>]*>`))![0];

describe("the ads form page", () => {
  it("does not offer a platform with no connection", async () => {
    const html = await page(["meta", "snapchat"]);
    expect(box(html, "google")).toContain("disabled");
    expect(box(html, "tiktok")).toContain("disabled");
    expect(box(html, "meta")).not.toContain("disabled");
    expect(html).toContain('data-testid="soon-google"');
  });
  it("asks each platform's questions beside it, hidden until ticked",
    async () => {
      const html = await page(["meta", "tiktok", "snapchat", "linkedin",
        "x", "reddit"]);
      for (const n of ADS_NEEDS) {
        expect(html).toContain(`name="${n.field}"`);
        expect(html).toContain(n.ask);
      }
      expect(html).toContain("group-has-[[name=platform]:checked]/p:grid");
      expect((await page(["google"])).includes('name="meta-page"'))
        .toBe(false);
    });
  it("says Google's ad is a search ad that promises no sale", async () => {
    const html = await page(["google"]);
    expect(html).toContain("search ad that sends people to your page");
  });
  it("says what Snapchat's own picture must be", async () => {
    expect(await page(["snapchat"])).toContain("upright (9:16)");
    expect(await page(["meta"])).not.toContain("upright (9:16)");
  });
  it("names every daily minimum of the table", async () => {
    const html = await page(["snapchat", "linkedin", "tiktok"]);
    for (const [, m] of Object.entries(ADS_MINIMUMS)) {
      expect(html).toContain(`AED ${m.aed} a day`);
    }
    expect(html).toContain("AED 37 a day");
    expect(html).toContain("AED 5 a day");
  });
  it("asks for no pixel or app, in either language", async () => {
    for (const lang of ["en", "ar"]) {
      const html = await page(["meta", "google"], lang);
      expect(html).not.toMatch(/name="(pixel|app)-/);
      expect(html).toContain('name="lead-form"');
    }
  });
});
