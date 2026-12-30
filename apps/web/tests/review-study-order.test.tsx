// LEDGER 5dq, 5dr: there is no study fee. An order stored while there
// was one is never offered for payment, asked for by id or not.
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
import { CLIENT, jobWorld } from "./job-world";

let w: Awaited<ReturnType<typeof jobWorld>>;
let real = "";
const old = `${CLIENT}-study`;
beforeAll(async () => {
  w = await jobWorld({ brief: false });
  const c = await w.w.flow.choose(CLIENT, "lean",
    { start: uaeDayAt(), days: 45 }, "website");
  if (!c.ok) throw new Error(c.message);
  real = c.order.id;
  const made = await w.kit.ports.store.create(CLIENT, "signup-order",
    { ...c.order, id: old, tier: "study", service: undefined,
      orderedServices: undefined });
  if (!made.ok) throw new Error(made.code);
}, 120_000);
afterAll(async () => { await w?.kit.close(); });

const page = async (order?: string) => html(await Checkout({
  params: Promise.resolve({ client: CLIENT }),
  searchParams: Promise.resolve(order ? { order } : {}) }));

it.each([undefined, old])("asked %s: the real order shows",
  async (asked) => {
    expect((await w.w.book.orders(CLIENT)).map((o) => o.id))
      .toContain(old);
    const out = await page(asked);
    expect(out).not.toContain(old);
    expect(out).toContain(real);
  });
