// The agency charges no VAT (LEDGER 4io): a priced list shows the
// plain total and no VAT line, and never one (LEDGER 4ru).
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next-intl/server", () => ({
  getLocale: async () => "en",
  getTranslations: async () => (k: string) => k,
}));
vi.mock("../src/lib/line-text", () => ({
  lineNamer: async () => (d: string) => d,
}));

vi.mock("../src/components/client/seo-geo-note", () => ({
  SeoGeoNote: () => null,
}));

import { PricedLines } from "../src/components/client/priced";
import { VAT_BP } from "../src/server/money";

const lines = [{ kind: "service", description: "Search", quantity: 1,
  unitFils: 10_000, netFils: 10_000, taxNote: false }];
const html = async (vatFils: number) => renderToStaticMarkup(
  await PricedLines({ s: { lines, netFils: 10_000, vatFils,
    grossFils: 10_000 + vatFils } }));

describe("the agency's prices carry no VAT", () => {
  it("the single VAT setting is off", () => {
    expect(VAT_BP).toBe(0);
  });
  it("renders no VAT line and a total equal to the price", async () => {
    const out = await html(0);
    expect(out).not.toContain('data-testid="vat"');
    expect(out).toMatch(/data-testid="total"[^>]*>[^<]*100\.00/);
  });
  it("renders no VAT line even when a VAT amount is set (4ru)",
    async () => {
      const out = await html(500);
      expect(out).not.toContain('data-testid="vat"');
      expect(out).not.toMatch(/VAT/i);
    });
});
