// Review of the ads pages (w-review, ads-host): an order that is not
// the client's own is never filed, and the return from an ads connect
// lands on a page.
import { describe, expect, it, vi } from "vitest";
import { adsFormStore } from "../../../packages/host-prod/src/ads-form";
import { freshDb, host } from "../../../packages/host-prod/tests/kit";
import { openOrder } from "./ads-kit";

const OWN = vi.hoisted((): Record<string, string[]> => ({
  "kestrel-bakery": ["ord-1"], "other-florist": ["ord-9"] }));
const state = vi.hoisted(() => ({ seat: { client: "kestrel-bakery",
  session: "s1" } as { client: string; session: string },
prod: undefined as unknown }));
vi.mock("next/navigation", () => ({
  redirect: (u: string) => { throw new Error(`REDIRECT ${u}`); },
  notFound: () => { throw new Error("NOT_FOUND"); } }));
vi.mock("../src/server/seat", () => ({
  CONNECT_COOKIE: "connect",
  requireSeat: async () => state.seat,
  requireClientPerson: async () => state.seat }));
vi.mock("../src/server/data/mine-money", () => ({
  moneyOf: async (_s: unknown, client: string) => ({ ok: true,
    value: { orders: (OWN[client] ?? []).map((id) => ({ id })) } }) }));
vi.mock("../src/server/data/mine-setup", () => ({
  setupOf: async () => ({ ok: true, value: { links: [] } }) }));
vi.mock("../src/server/host", () => ({
  kit: async () => ({ prod: state.prod, connect: {
    returnId: (p: string) => p, complete: async () => ({ ok: true }) } }) }));

function form(order: string) {
  const f = new FormData();
  for (const [k, v] of Object.entries({ order, platform: "meta",
    goal: "sales", emirate: "dubai", language: "english",
    budget: "5000", tier: "",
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

describe("the ads form is filed only for the client's own order", () => {
  it("refuses an order id of another client, and keeps nothing",
    async () => {
      const h = await host(await freshDb());
      state.prod = h;
      // the sign-up's own records: the action checks them as well
      await openOrder(h, "kestrel-bakery", "ord-1");
      await openOrder(h, "other-florist", "ord-9");
      const s = adsFormStore(h.db, h.time.iso);
      expect(await run(form("ord-9"))).toContain("error=not-yours");
      expect(await run(form("made-up"))).toContain("error=not-yours");
      expect(await s.orders()).toEqual([]);
      // the other client can still file their own order afterwards
      state.seat = { client: "other-florist", session: "s2" };
      expect(await run(form("ord-9"))).toContain("saved=1");
    });
});

describe("the return from an ads connect", () => {
  it("lands the client back on a page, not a missing one", async () => {
    state.seat = { client: "kestrel-bakery", session: "s1" };
    const { GET } = await import(
      "../src/app/client/connect/[id]/return/route");
    const { NextRequest } = await import("next/server");
    const res = await GET(new NextRequest(
      "https://app.test/client/connect/zernio/return"),
    { params: Promise.resolve({ id: "zernio" }) });
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toContain("/client/setup");
  });
});
