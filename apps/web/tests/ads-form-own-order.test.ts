// FIX-SOCIAL-ORDER item 6: the ads form's action takes the order id
// from a hidden field. It may write a record only for an order that is
// one of the signed-in client's own, never for an id picked at will.
import { describe, expect, it, vi } from "vitest";
import { adsFormStore } from "../../../packages/host-prod/src/ads-form";
import { freshDb, host } from "../../../packages/host-prod/tests/kit";
import { openOrder } from "./ads-kit";

const state = vi.hoisted(() => ({ seat: { client: "kestrel-bakery" } as
  { client: string | null }, prod: undefined as unknown }));
vi.mock("next/navigation", () => ({ redirect: (u: string) => {
  throw new Error(`REDIRECT ${u}`); } }));
vi.mock("../src/server/seat", () => ({
  requireSeat: async () => state.seat }));
// the client's own orders, read from the sign-up records of the host
vi.mock("../src/server/data/mine-money", () => ({
  moneyOf: async (_s: unknown, client: string) => {
    const l = await (state.prod as Awaited<ReturnType<typeof host>>)
      .ports.store.list(client, "signup-order");
    return { ok: true, value: { orders: l.ok ? l.records.map((r) =>
      ({ id: (r.record as { id: string }).id })) : [] } };
  } }));
vi.mock("../src/server/host", () => ({
  kit: async () => ({ prod: state.prod }) }));

function form(order: string) {
  const f = new FormData();
  for (const [k, v] of Object.entries({ order, platform: "meta",
    goal: "bookings", emirate: "dubai", language: "english",
    budget: "6000", tier: "",
    // the destination the goal needs (the page, its form, the pixel)
    "lead-page": "100200300", "lead-form": "400500600",
    "lead-link": "https://bakery.example/enquire",
    "pixel-id": "700800900", "pixel-event": "PURCHASE" })) f.append(k, v);
  return f;
}
async function run(f: FormData) {
  const { saveAdsForm } = await import("../src/app/start/ads/actions");
  try { await saveAdsForm(f); return ""; }
  catch (e) { return (e as Error).message; }
}

describe("the ads form keeps the client's own orders only", () => {
  it("writes no record for an order id the client never opened",
    async () => {
      const h = await host(await freshDb());
      state.prod = h; state.seat = { client: "kestrel-bakery" };
      const s = adsFormStore(h.db, h.time.iso);
      expect(await run(form("made-up-9"))).toContain("error=not-yours");
      expect(await s.orders()).toEqual([]);
    });
  it("writes no record for another client's order, even a new form",
    async () => {
      const h = await host(await freshDb());
      state.prod = h; state.seat = { client: "kestrel-bakery" };
      await openOrder(h, "other-florist", "flo-1");
      const s = adsFormStore(h.db, h.time.iso);
      expect(await run(form("flo-1"))).toContain("error=not-yours");
      expect(await s.orders()).toEqual([]);
    });
  it("writes the record for the client's own order", async () => {
    const h = await host(await freshDb());
    state.prod = h; state.seat = { client: "kestrel-bakery" };
    await openOrder(h, "kestrel-bakery", "bak-1");
    const s = adsFormStore(h.db, h.time.iso);
    expect(await run(form("bak-1"))).toContain("saved=1");
    expect((await s.read("bak-1"))!.client).toBe("kestrel-bakery");
  });
});
