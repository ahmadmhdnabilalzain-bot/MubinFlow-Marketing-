// A paid order always has a chat (LEDGER 4qp): a tier's order shows it
// on each service it covers, one with no service on record on every tab,
// and checkout makes no new order until a service is picked.
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { html } from "./home-orders-kit";

vi.mock("next-intl/server", async () =>
  (await import("./home-orders-kit")).nextIntl());
vi.mock("../src/server/signup-seat", () => ({
  seatForClient: async () => ({}) }));
vi.mock("../src/server/data/waiting", () => ({
  waitingFor: async () => [] }));
vi.mock("next/navigation", async (real) => ({
  ...await real<object>(),
  redirect: (to: string) => { throw new Error(`to ${to}`); } }));
import { orderService } from "../src/app/checkout/[client]/actions";
import Checkout from "../src/app/checkout/[client]/page";
import { threadOf, threadSay } from "../src/server/data/mine-thread";
import { ordersToAsk } from "../src/server/data/order-chat";
import { CLIENT, jobWorld, markPaid } from "./job-world";

const DAY = 86_400_000;
let w: Awaited<ReturnType<typeof jobWorld>>;
beforeAll(async () => { w = await jobWorld({ brief: false }); }, 120_000);
afterAll(async () => { await w?.kit.close(); });

const later = (days: number) => new Date(Date.now() + days * DAY)
  .toISOString().slice(0, 10);
const open = (service: string) => ordersToAsk(w.kit, w.owner, CLIENT,
  service);

/** A paid order of a tier, chosen with no service named. */
async function tierOrder(days: number) {
  const got = await w.w.flow.choose(CLIENT, "standard",
    { start: later(days), days: 45 });
  // the standard tier sells content and boosting
  if (!got.ok) throw new Error(got.message);
  await markPaid(w.kit, got.order.id);
  return got.order;
}

it("a tier's order has its chat on each service it covers", async () => {
  const order = await tierOrder(200);
  const covers = order.orderedServices!;
  expect(covers.length).toBeGreaterThan(1);
  for (const service of covers) {
    expect(await open(service)).toContain(order.id);
  }
  expect(await open("logo-identity")).not.toContain(order.id);
  expect(await threadSay(w.owner, CLIENT,
    { chat: "order", job: order.id }, "Where is my plan?", covers[1]!))
    .toMatchObject({ ok: true });
  const t = await threadOf(w.owner, CLIENT, covers[0]!);
  expect(t.ok && t.value.entries.map((e) => e.text.en))
    .toContain("Where is my plan?");
});

it("an old paid order with no service is never left without", async () => {
  const order = await tierOrder(300);
  const s = w.kit.ports.store;
  const had = await s.get(CLIENT, "signup-order", order.id);
  if (!had.ok) throw new Error(had.message);
  const { orderedServices: _s, ...unnamed } = had.record;
  await s.replace(CLIENT, "signup-order", unnamed as never, had.version);
  for (const service of ["website", "organic-social", "paid-social",
    "search-optimisation", "logo-identity"]) {
    expect(await open(service)).toContain(order.id);
  }
});

it("checkout makes no order until a service is picked", async () => {
  const before = (await w.w.book.orders(CLIENT)).length;
  const form = new FormData();
  for (const [k, v] of [["client", CLIENT], ["tier", "lean"],
    ["start", later(400)], ["days", "45"]]) form.set(k!, v!);
  await expect(orderService(form)).rejects.toThrow(
    `to /checkout/${CLIENT}?error=service-not-picked`);
  expect((await w.w.book.orders(CLIENT)).length).toBe(before);
  const page = await html(await Checkout({
    params: Promise.resolve({ client: CLIENT }),
    searchParams: Promise.resolve({ error: "service-not-picked" }) }));
  expect(page).toContain('role="alert"');
  expect(page).toContain("Which service is this order for?</p>");
  const radios = page.match(/<input[^>]*name="service"[^>]*>/g)!;
  expect(radios.length).toBeGreaterThan(0);
  expect(radios.every((r) => r.includes("required"))).toBe(true);
});
