// CAM-03: the ads order form's server action writes the record through
// the production host's database and the record reads back. The real
// action, the real store, an in-process PostgreSQL; only the sign-in
// seat and the redirect are stood in.
import { ADS_EMIRATES } from "@payroll/contract";
import { describe, expect, it, vi } from "vitest";
import {
  marketingAdsFormFields, parseMarketingAdsForm,
} from "@payroll/contract";
import { adsFormStore } from "../../../packages/host-prod/src/ads-form";
import { freshDb, host } from "../../../packages/host-prod/tests/kit";
import { openOrder } from "./ads-kit";

const OWN = vi.hoisted((): Record<string, string[]> => ({
  "kestrel-bakery": ["ord-1", "ord-2"], "other-florist": ["ord-9"] }));
const state = vi.hoisted(() => ({ seat: { client: "kestrel-bakery" } as
  { client: string | null }, prod: undefined as unknown }));
vi.mock("next/navigation", () => ({ redirect: (u: string) => {
  throw new Error(`REDIRECT ${u}`); } }));
vi.mock("../src/server/seat", () => ({
  requireSeat: async () => state.seat }));
vi.mock("../src/server/data/mine-money", () => ({
  moneyOf: async (_s: unknown, client: string) => ({ ok: true,
    value: { orders: (OWN[client] ?? []).map((id) => ({ id })) } }) }));
vi.mock("../src/server/host", () => ({
  kit: async () => ({ prod: state.prod }) }));

function form(o: Record<string, string | string[]> = {}) {
  const f = new FormData();
  const d: Record<string, string | string[]> = { order: "ord-1",
    platform: ["meta", "google"], "account-meta": "act_2002",
    "meta-page": "yes", goal: "bookings",
    language: ["modern-standard-arabic", "english"], budget: "6,000",
    "lead-page": "100200300", "lead-form": "400500600",
    "lead-link": "https://bakery.example/enquire", ...o };
  for (const [k, v] of Object.entries(d)) {
    for (const x of Array.isArray(v) ? v : [v]) f.append(k, x);
  }
  return f;
}
async function run(f: FormData) {
  const { saveAdsForm } = await import("../src/app/start/ads/actions");
  try { await saveAdsForm(f); return ""; }
  catch (e) { return (e as Error).message; }
}
async function world() {
  const h = await host(await freshDb());
  state.prod = h;
  state.seat = { client: "kestrel-bakery" };
  await openOrder(h, "kestrel-bakery", "ord-1");
  return adsFormStore(h.db, h.time.iso);
}

describe("the form's fields", () => {
  it("read into the input: platforms with accounts, budget typed", () => {
    const r = parseMarketingAdsForm(marketingAdsFormFields(form()));
    expect(r).toMatchObject({ ok: true, input: {
      platforms: [{ platform: "meta", adAccount: "act_2002" },
        { platform: "google", adAccount: null }],
      goal: "bookings", monthlyAdBudgetAed: 6000 } });
  });
  it("refuse a word that is not a choice, or a budget not whole", () => {
    for (const o of [{ goal: "fame" }, { emirate: ["riyadh"] },
      { language: ["klingon"] }, { budget: "12.5" }, { budget: "" },
      { platform: [] }]) {
      const r = parseMarketingAdsForm(marketingAdsFormFields(form(o)));
      expect(r.ok).toBe(false);
    }
  });
});

describe("the server action", () => {
  it("writes the record and it reads back, with no price", async () => {
    const s = await world();
    expect(await run(form())).toContain("saved=1");
    const r = (await s.read("ord-1"))!;
    expect(r.client).toBe("kestrel-bakery");
    expect(r.adBudget).toEqual({ monthlyAed: 6000, paidTo: "platforms" });
    expect(r.emirates).toEqual([...ADS_EMIRATES]);
  });
  it("says at once what the payment still waits for", async () => {
    await world();
    const to = await run(form());
    expect(to).toContain("saved=1");
    expect(to).toContain("why=");
  });
  it("keeps one record when the form is saved again", async () => {
    const s = await world();
    await run(form()); await run(form({ goal: "awareness" }));
    expect(await s.orders()).toEqual(["ord-1"]);
    expect((await s.read("ord-1"))!.goal).toBe("awareness");
  });
  it("sends a bad form back with the problem and keeps nothing", async () => {
    const s = await world();
    expect(await run(form({ emirate: ["dubai"] }))).toContain("error=invalid");
    expect(await s.orders()).toEqual([]);
  });
  it("refuses no order, a person with no client, and another's", async () => {
    const s = await world();
    expect(await run(form({ order: "" }))).toContain("error=no-order");
    state.seat = { client: null };
    expect(await run(form())).toContain("error=no-order");
    state.seat = { client: "kestrel-bakery" };
    await run(form());
    await openOrder(state.prod as never, "other-florist", "ord-2");
    state.seat = { client: "other-florist" };
    expect(await run(form({ goal: "awareness" })))
      .toContain("not-yours");
    expect((await s.read("ord-1"))!.goal).toBe("bookings");
  });
});
