// Held money and a second payment reach the Account Manager's screen in
// words: filed by the host's own writer, read on the team's queue page.
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { checkoutHolds }
  from "../../../packages/host-prod/src/checkout-holds";
import { pgRecords } from "../../../packages/host-prod/src/kv";
import { freshDb, host } from "../../../packages/host-prod/tests/kit";
import TeamQueue from "../src/app/team/queue/page";
import { listQueue } from "../src/server/team-queue-node";

const state = vi.hoisted(() => ({ lang: "en", records: null as unknown }));
vi.mock("../src/server/owner/page", () => ({
  screenLang: async () => state.lang }));
vi.mock("../src/server/team/access", () => ({
  requireTeam: async () => ({}), personOf: () => "u-1" }));
vi.mock("../src/server/team/queue", () => ({
  teamQueue: async () => listQueue(state.records as never) }));
vi.mock("../src/app/team/queue/actions", () => ({ move: () => {} }));
vi.mock("next/link", () => ({ default: (p: { href: string;
  children: unknown }) => <a href={p.href}>{p.children as never}</a> }));

let h: Awaited<ReturnType<typeof host>>;
beforeAll(async () => {
  h = await host(await freshDb());
  state.records = pgRecords(h.db, h.time.iso);
  const order = { client: "kestrel-bakery", id: "o-1", tier: "standard",
    service: "website", grossFils: 90000, creditFils: 0, pages: {},
    held: { session: "cs_1", amountFils: 50000, at: h.time.iso(),
      why: "We have your payment." },
    differs: [{ session: "cs_2", dueFils: 0, paidFils: 50000 }] };
  await checkoutHolds(h.ports.store, h).onHeld(order as never);
}, 120_000);
afterAll(async () => { await h?.close(); });

const screen = async (lang: string) => {
  state.lang = lang;
  return renderToStaticMarkup(await TeamQueue({
    searchParams: Promise.resolve({}) }));
};

describe("money to settle, on the team's screen", () => {
  it("says what happened and what to do, never a code", async () => {
    const page = await screen("en");
    expect(page).toContain("A payment is held and the order&#x27;s work "
      + "waits");
    expect(page).toContain("The client paid twice for one order");
    expect(page).toContain("500.00");
    expect(page).not.toMatch(/>payment-(held|twice)</);
  });
  it("says it in Arabic too", async () => {
    const page = await screen("ar");
    expect(page).toContain("دفعة محتجزة");
    expect(page).toContain("دفع العميل مرتين");
    expect(page).not.toMatch(/>payment-(held|twice)</);
  });
});
