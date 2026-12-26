// LEDGER 4tz: an order with no service on record is led to the chat that
// asks which one. No pay button, amount or service name is shown for it.
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { uaeDayAt } from "../src/lib/uae-day";
import { html } from "./home-orders-kit";

vi.mock("next-intl/server", async () =>
  (await import("./home-orders-kit")).nextIntl());
vi.mock("../src/server/signup-seat", () => ({
  seatForClient: async () => ({}) }));
vi.mock("../src/server/data/waiting", () => ({
  waitingFor: async () => [] }));
import Checkout from "../src/app/checkout/[client]/page";
import { payNeed } from "../src/server/data/order-truth";
import { CLIENT, jobWorld } from "./job-world";

let w: Awaited<ReturnType<typeof jobWorld>>;
beforeAll(async () => { w = await jobWorld({ brief: false }); }, 120_000);
afterAll(async () => { await w?.kit.close(); });

it("an order with no service on record shows nothing to pay", async () => {
  const chosen = await w.w.flow.choose(CLIENT, "lean",
    { start: uaeDayAt(), days: 45 }, "website");
  if (!chosen.ok) throw new Error(chosen.message);
  const id = chosen.order.id;
  await w.w.book.amend(CLIENT, id,
    { service: undefined, orderedServices: undefined } as never);
  const need = await payNeed(w.owner, CLIENT, id);
  expect(need?.href ?? "/client/chat").toBe("/client/chat");
  const page = await html(await Checkout({
    params: Promise.resolve({ client: CLIENT }),
    searchParams: Promise.resolve({ order: id }) }));
  const card = page.slice(page.indexOf('data-testid="order"'));
  expect(card).toContain('data-testid="pay-mend"');
  expect(card).toContain('href="/client/chat"');
  expect(card).not.toContain('type="submit"');
  expect(card).not.toContain("AED");
  expect(card).not.toMatch(/website/i);
});
