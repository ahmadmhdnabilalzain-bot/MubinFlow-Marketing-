// After a save the ads page says which budget is in force, never only
// that it saved: the real save action, then the real page.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { freshDb, host } from "../../../packages/host-prod/tests/kit";
import { openOrder } from "./ads-kit";

const state = vi.hoisted(() => ({ prod: undefined as unknown }));
vi.mock("next/navigation", () => ({ redirect: (u: string) => {
  throw new Error(`REDIRECT ${u}`); } }));
vi.mock("next-intl/server", () => ({ getLocale: async () => "en",
  getTranslations: async () => () => "soon" }));
vi.mock("../src/server/seat", () => ({
  requireSeat: async () => ({ client: "kestrel-bakery" }) }));
vi.mock("../src/server/data/mine-money", () => ({
  moneyOf: async () => ({ ok: true,
    value: { orders: [{ id: "bak-1" }] } }) }));
vi.mock("../src/server/host", () => ({
  kit: async () => ({ prod: state.prod }) }));
vi.mock("../src/server/ads-builders", () => ({
  adsBuilders: async () => new Set(["meta"]) }));
vi.mock("../src/components/signup/frame", () => ({
  Frame: ({ children }: { children: unknown }) => children,
  Card: ({ children }: { children: unknown }) => children }));
vi.mock("../src/components/client/submit", () => ({
  Submit: () => null }));
vi.mock("../src/app/start/ads/files", () => ({ AdFiles: () => null }));
vi.mock("../src/app/start/ads/needs", () => ({ Needs: () => null }));

type H = Awaited<ReturnType<typeof host>>;

async function save(budget: string) {
  const f = new FormData();
  for (const [k, v] of Object.entries({ order: "bak-1", platform: "meta",
    "meta-page": "yes", goal: "followers", emirate: "dubai",
    language: "english", budget, tier: "" })) f.append(k, v);
  const { saveAdsForm } = await import("../src/app/start/ads/actions");
  const went = await saveAdsForm(f).then(() => "",
    (e: Error) => e.message);
  expect(went).toContain("saved=1");
}

async function page() {
  const { default: AdsForm } = await import("../src/app/start/ads/page");
  return renderToStaticMarkup(createElement("div", null, await AdsForm({
    searchParams: Promise.resolve({ order: "bak-1", saved: "1" }) })));
}

/** The order paid, with a yes to AED 6000 on it. */
async function paid(h: H) {
  const got = await h.ports.store.get("kestrel-bakery", "signup-order",
    "bak-1");
  if (!got.ok) throw new Error(got.message);
  await h.ports.store.replace("kestrel-bakery", "signup-order", {
    ...got.record, state: "paid", adYes: { aed: 6000, at: h.time.iso(),
      by: "kestrel-bakery", hash: "a".repeat(64) } }, got.version);
}

describe("the ads page after a save", () => {
  it("says what is agreed before payment and what is in force after",
    async () => {
      const h = await host(await freshDb());
      state.prod = h;
      await openOrder(h, "kestrel-bakery", "bak-1");
      await save("6000");
      expect(await page()).toContain("AED 6000 a month is not agreed yet");
      await paid(h);
      await save("9000");
      expect(await page()).toContain("in force stays AED 6000");
      expect(await page()).toContain("AED 9000");
      await save("1000");
      expect(await page()).toContain("budget in force: AED 1000 a month");
      await h.close();
    }, 90_000);
});
