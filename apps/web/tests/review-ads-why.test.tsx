// The ads form shows the reason its own action gave, never words that
// somebody put in the address.
import { describe, expect, it, vi } from "vitest";
import { html } from "./audit-kit";
import { signWords } from "../src/server/signed-words";

vi.mock("next-intl/server", () => ({ getLocale: async () => "en",
  getTranslations: async () => (k: string) => k }));
vi.mock("../src/app/start/ads/actions", () => ({
  saveAdsForm: async () => undefined }));
vi.mock("../src/server/seat", () => ({ requireSeat: async () => ({}) }));
vi.mock("../src/server/data/mine-money", () => ({ moneyOf: async () =>
  ({ ok: true, value: { orders: [{ id: "o1" }] } }) }));

const page = async (q: Record<string, string>) => {
  const { default: AdsForm } = await import("../src/app/start/ads/page");
  return html(await AdsForm({ searchParams: Promise.resolve(q) }));
};

describe("the reason on the ads form", () => {
  it("is not taken from a typed address", async () => {
    const out = await page({ error: "invalid", why: "Call this number" });
    expect(out).not.toContain("Call this number");
  });
  it("shows when the action signed it", async () => {
    const out = await page({ error: "invalid", why: "budget: whole AED",
      sig: signWords("budget: whole AED") });
    expect(out).toContain("budget: whole AED");
  });
});

describe("every reason the action sends", () => {
  it("is signed, so the page shows it", async () => {
    const source = (await import("node:fs")).readFileSync(
      new URL("../src/app/start/ads/actions.ts", import.meta.url), "utf8");
    expect(source).toMatch(/q\.why \? \{ sig: signWords\(q\.why\) \}/);
    expect(source.match(/signWords\(/g)).toHaveLength(1);
  });
});
