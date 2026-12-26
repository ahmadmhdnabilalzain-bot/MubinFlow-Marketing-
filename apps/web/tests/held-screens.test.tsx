// A client whose money is held never reads that the order is unpaid:
// each screen says the one sentence kept with the payment.
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { uaeDayAt } from "../src/lib/uae-day";
import { html, words } from "./home-orders-kit";

vi.mock("next-intl/server", async () =>
  (await import("./home-orders-kit")).nextIntl());
vi.mock("../src/server/signup-seat", () => ({
  seatForClient: async () => ({}) }));
vi.mock("../src/server/data/waiting", () => ({
  waitingFor: async () => [] }));
vi.mock("../src/server/flags", async (real) => ({
  ...await real<object>(), paymentsOn: () => true }));
const seat = vi.hoisted(() => ({ now: undefined as unknown }));
vi.mock("../src/server/seat", async (real) => ({
  ...await real<object>(), requireClientPerson: async () => seat.now }));
import ClientHome from "../src/app/client/page";
import Checkout from "../src/app/checkout/[client]/page";
import Invoices from "../src/app/invoices/[client]/page";
import { heldWhy, payNeed, truthOf } from
  "../src/server/data/order-truth";
import { JobPay } from "../src/components/client/job-cards";
import { CLIENT, jobWorld } from "./job-world";

const WHY = "We have your payment. Work starts by itself once we have: "
  + "the website questions.";
const NEVER = new RegExp("unpaid order|Payment is not open|[Pp]ay in full|"
  + "you pay\\b|package is paid|Payment opens");
let w: Awaited<ReturnType<typeof jobWorld>>;
let id: string;
beforeAll(async () => {
  w = await jobWorld({ brief: false });
  const c = await w.w.flow.choose(CLIENT, "lean",
    { start: uaeDayAt(), days: 45 }, "website");
  if (!c.ok) throw new Error(c.message);
  id = c.order.id;
  const at = new Date().toISOString();
  await w.w.book.amend(CLIENT, id, { session: "cs_held",
    held: { session: "cs_held", amountFils: c.order.grossFils, at,
      why: WHY, missing: true },
    notices: [{ kind: "held", at, text: WHY }] });
}, 120_000);
afterAll(async () => { await w?.kit.close(); });

const checkout = async () => words(await html(await Checkout({
  params: Promise.resolve({ client: CLIENT }),
  searchParams: Promise.resolve({ order: id }) })));

it("checkout says the one sentence, once, and asks nothing", async () => {
  const page = await checkout();
  expect(page).not.toMatch(NEVER);
  expect(page.split(WHY)).toHaveLength(2);
});

it("the other screens are given the same sentence", async () => {
  expect(await heldWhy(CLIENT, id)).toBe(WHY);
  expect(await payNeed(w.owner, CLIENT, id))
    .toMatchObject({ code: "paid-waiting", why: WHY, href: null });
  const o = await w.w.book.order(CLIENT, id);
  const truth = await truthOf(w.owner, CLIENT, [o!]);
  expect(truth.get(id)?.held).toBe(WHY);
});

it("the job's pay card says it too, and nothing of paying", async () => {
  const v = { order: id, job: "J-1", paid: false, payable: false,
    gate: { ok: false, code: "unpaid" },
    need: { code: "paid-waiting", href: null, why: WHY } };
  const card = words(await html(await JobPay({ v: v as never,
    client: CLIENT, job: "J-1" } as never)));
  expect(card).toContain(WHY);
  expect(card).not.toMatch(NEVER);
  expect(card).not.toMatch(/order is paid|Pay this order/);
});

it("the invoices page says it, not that nothing is paid", async () => {
  const page = words(await html(await Invoices({
    params: Promise.resolve({ client: CLIENT }) })));
  expect(page).not.toMatch(NEVER);
  expect(page.split(WHY)).toHaveLength(2);
});

it("home says it once, and offers no way to pay", async () => {
  seat.now = w.owner;
  const raw = await html(await ClientHome());
  const page = words(raw);
  expect(page).not.toMatch(NEVER);
  expect(page).not.toMatch(/Waiting for payment|Payment did not/);
  expect(raw).not.toContain("/checkout");
  expect(page.split(WHY)).toHaveLength(2);
});
