// After a save the ads page says which budget is in force, never only
// that it saved: the real save action, then the real page.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { openOrder } from "./ads-kit";
import { prodKit } from "./prod-kit";

const state = vi.hoisted(() => ({ kit: undefined as unknown }));
vi.mock("../src/server/signup", () => ({ signupWorld: async () => {
  const { world } = await import("../src/server/signup-world");
  return world(state.kit as never);
} }));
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
  kit: async () => state.kit }));
vi.mock("../src/server/ads-builders", () => ({
  adsBuilders: async () => new Set(["meta"]) }));
vi.mock("../src/components/signup/frame", () => ({
  Frame: ({ children }: { children: unknown }) => children,
  Card: ({ children }: { children: unknown }) => children }));
vi.mock("../src/components/client/submit", () => ({
  Submit: () => null }));
vi.mock("../src/app/start/ads/files", () => ({ AdFiles: () => null }));
vi.mock("../src/app/start/ads/needs", () => ({ Needs: () => null }));

type H = NonNullable<Awaited<ReturnType<typeof prodKit>>["kit"]["prod"]>;

async function save(budget: string) {
  const f = new FormData();
  for (const [k, v] of Object.entries({ order: "bak-1", platform: "meta",
    "meta-page": "yes", goal: "followers", emirate: "dubai",
    language: "english", budget, tier: "" })) f.append(k, v);
  const { saveAdsForm } = await import("../src/app/start/ads/actions");
  const went = await saveAdsForm(f).then(() => "",
    (e: Error) => e.message);
  return went;
}

async function page() {
  const { default: AdsForm } = await import("../src/app/start/ads/page");
  return renderToStaticMarkup(createElement("div", null, await AdsForm({
    searchParams: Promise.resolve({ order: "bak-1", saved: "1" }) })));
}

const order = async (h: H) => {
  const got = await h.ports.store.get("kestrel-bakery", "signup-order",
    "bak-1");
  if (!got.ok) throw new Error(got.message);
  return got;
};
async function patch(h: H, more: object) {
  const got = await order(h);
  await h.ports.store.replace("kestrel-bakery", "signup-order",
    { ...got.record, ...more }, got.version);
}
/** The order paid, with a yes to AED 6000 on it. */
const paid = (h: H) => patch(h, { state: "paid", adYes: { aed: 6000,
  at: h.time.iso(), by: "kestrel-bakery", hash: "a".repeat(64) } });

describe("the ads page after a save", () => {
  it("says what is agreed before payment and what is in force after",
    async () => {
      const { kit } = await prodKit();
      state.kit = kit;
      const h = kit.prod!;
      await openOrder(h, "kestrel-bakery", "bak-1");
      expect(await save("6000")).toContain("saved=1");
      expect(await page()).toContain("AED 6000 a month is not agreed yet");
      // an open page is closed by the web's own sign-up service
      await patch(h, { session: "page-1" });
      const sent: string[] = [];
      vi.stubGlobal("fetch", async () => new Response("", { status: 500 }));
      expect(await save("7000")).toContain("error=payment-page-open");
      expect((await order(h)).record.session).toBe("page-1");
      vi.stubGlobal("fetch", async (u: string) => {
        sent.push(String(u));
        return new Response(JSON.stringify({ status: "expired" }));
      });
      expect(await save("7000")).toContain("saved=1");
      expect(sent.join()).toContain("/page-1/expire");
      vi.unstubAllGlobals();
      const shut = await order(h);
      expect(shut.record.session).toBeUndefined();
      expect(shut.record.closedPages).toEqual(["page-1"]);
      await paid(h);
      expect(await save("9000")).toContain("saved=1");
      expect(await page()).toContain("in force stays AED 6000");
      expect(await page()).toContain("AED 9000");
      expect(await save("1000")).toContain("saved=1");
      expect(await page()).toContain("budget in force: AED 1000 a month");
      await h.close();
    }, 90_000);
});
