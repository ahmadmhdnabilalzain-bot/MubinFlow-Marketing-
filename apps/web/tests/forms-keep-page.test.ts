// The ads and search forms close an open payment page only for a save
// that loses an answer or could no longer be paid for; an unchanged or
// refused save closes nothing. A page that will not close stops the
// change.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { adsFormStore } from "../../../packages/host-prod/src/ads-form";
import { freshDb, host } from "../../../packages/host-prod/tests/kit";
import { openOrder } from "./ads-kit";

const s = vi.hoisted(() => ({ prod: undefined as unknown,
  closed: [] as string[], stuck: false }));
vi.mock("next/navigation", () => ({ redirect: (u: string) => {
  throw new Error(`REDIRECT ${u}`); } }));
vi.mock("../src/server/seat", () => ({
  requireSeat: async () => ({ client: "kestrel-bakery" }) }));
vi.mock("../src/server/data/mine-money", () => ({
  moneyOf: async () => ({ ok: true, value: { orders: [{ id: "bak-1",
    service: "search-optimisation", state: "awaiting-payment" }] } }) }));
vi.mock("../src/server/data/common", async (real) => ({
  ...await real<object>(), seatFor: async () => ({ ok: true,
    value: { prod: s.prod } }) }));
vi.mock("../src/server/host", () => ({
  kit: async () => ({ prod: s.prod }) }));
vi.mock("../src/server/pay-page", () => ({
  closeOpenPage: async (_c: string, service: string) => {
    if (s.stuck) return { ok: false, code: "payment-page-open",
      message: "the page will not close" };
    s.closed.push(service);
    return undefined;
  } }));

const BASE: Record<string, string | string[]> = { order: "bak-1",
  platform: "meta", "meta-page": "yes", goal: "bookings",
  emirate: "dubai", language: "english", budget: "6000", tier: "",
  "lead-page": "100200300", "lead-form": "400500600",
  "lead-link": "https://bakery.example/enquire" };

async function save(change: Record<string, string | string[]> = {}) {
  const f = new FormData();
  for (const [k, v] of Object.entries({ ...BASE, ...change })) {
    for (const x of [v].flat()) f.append(k, x);
  }
  const { saveAdsForm } = await import("../src/app/start/ads/actions");
  try { await saveAdsForm(f); return ""; }
  catch (e) { return (e as Error).message; }
}

/** A saved form with a payment page open on its order. */
async function paying() {
  s.stuck = false;
  const h = await host(await freshDb());
  s.prod = h;
  await openOrder(h, "kestrel-bakery", "bak-1");
  expect(await save()).toContain("saved=1");
  const had = await h.ports.store.get("kestrel-bakery", "signup-order",
    "bak-1");
  if (!had.ok) throw new Error(had.message);
  const put = await h.ports.store.replace("kestrel-bakery",
    "signup-order", { ...had.record, session: "sess-1" }, had.version);
  if (!put.ok) throw new Error(put.message);
  s.closed = [];
  return adsFormStore(h.db, h.time.iso);
}

describe("an ads save while a payment page is open", () => {
  beforeEach(() => { s.closed = []; });
  it.each([["unchanged", {}], ["a larger budget", { budget: "9000" }],
    ["one more emirate", { emirate: ["dubai", "sharjah"] }]])(
    "keeps the page: %s", async (_n, change) => {
      await paying();
      expect(await save(change)).toContain("saved=1");
      expect(s.closed).toEqual([]);
    });
  it("closes nothing for a refused save", async () => {
    const forms = await paying();
    expect(await save({ budget: "much" })).toContain("error=invalid");
    expect(s.closed).toEqual([]);
    expect((await forms.read("bak-1"))!.adBudget.monthlyAed).toBe(6000);
  });
  const LOSES = { goal: "awareness", "lead-page": "", "lead-form": "",
    "lead-link": "" };
  it("closes the page when an answer goes missing", async () => {
    await paying();
    expect(await save(LOSES)).toContain("saved=1");
    expect(s.closed).toEqual(["paid-social"]);
  });
  it("closes the page when the change could not be paid for", async () => {
    await paying();
    // Google Search has no writer here: the till would now name it too
    expect(await save({ platform: ["meta", "google"] }))
      .toContain("saved=1");
    expect(s.closed).toEqual(["paid-social"]);
  });
  it("is not taken while the page will not close", async () => {
    const forms = await paying();
    s.stuck = true;
    expect(await save(LOSES)).toContain("error=payment-page-open");
    expect((await forms.read("bak-1"))!.goal).toBe("bookings");
  });
});

describe("a search form filing", () => {
  it("closes no page, filed or refused", async () => {
    s.stuck = false;
    s.closed = [];
    s.prod = await host(await freshDb());
    const { fileSearchForm } = await import(
      "../src/server/data/search-form-write");
    const form = { site: "https://bakery.example", sector: "food",
      areas: ["dubai"], goals: ["calls"], languages: ["en"] };
    const seat = { client: "kestrel-bakery" } as never;
    await fileSearchForm(seat, "bak-1", { ...form, areas: [] } as never);
    const r = await fileSearchForm(seat, "bak-1", form as never);
    await fileSearchForm(seat, "bak-1", form as never);
    expect(s.closed).toEqual([]);
    expect(r.ok || r.message).toBeTruthy();
  });
});
