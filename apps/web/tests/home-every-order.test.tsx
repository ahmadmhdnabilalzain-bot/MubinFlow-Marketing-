// The home, the waiting page, the orders page and the plan page over
// every order of a client, not only the newest.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { html, part, reset, row, state, step, words } from
  "./home-orders-kit";

vi.mock("next-intl/server", async () =>
  (await import("./home-orders-kit")).nextIntl());
vi.mock("../src/server/seat", () => ({
  requireClientPerson: async () => ({ client: "C-1", reader: "client",
    signer: { role: "client-owner" } }) }));
vi.mock("../src/server/flags", async (real) => ({
  ...await real<object>(), paymentsOn: () => true }));
vi.mock("../src/server/data/order-truth", async () => {
  const k = await import("./home-orders-kit");
  return { orderServices: async () => [],
  answersDue: async () => undefined,
  truthOf: k.truthOf, heldWhy: async (_c: string, o: string) =>
    k.state.held[o], payableNow: async (_c: string, o: string) =>
    k.state.payable[o] ?? false };
});
vi.mock("../src/server/data/mine-timeline", async () => {
  const k = await import("./home-orders-kit");
  return { timelineOfClient: async () => ({ ok: true, value: {
    ...k.state.timeline, website: true, pay: true,
    service: "website" } }) };
});
vi.mock("../src/server/ads-figures", () => ({
  adsShownFor: async () => false }));
vi.mock("../src/server/client-docs", async () => {
  const k = await import("./home-orders-kit");
  return { siteDocsOf: async () => ({ canApprove: k.state.docs,
    facts: [] }) };
});
vi.mock("../src/server/data/mine-ask", async () => {
  const k = await import("./home-orders-kit");
  return { asksOf: async () => ({ ok: true, value: k.state.asks }) };
});
vi.mock("../src/server/data/mine-money", async () => {
  const k = await import("./home-orders-kit");
  return { priced: async () => [], offeredTiers: async () =>
    ({ ok: true, value: null }),
  moneyOf: async () => ({ ok: true, value: { invoices: [],
    orders: (k.state.orders ?? []).map((o) => ({ ...o, lines: [],
      totals: { netFils: 0, vatFils: 0, grossFils: 0 },
      netFils: 0, vatFils: 0, grossFils: 0, creditFils: 0 })) } }) };
});
vi.mock("../src/components/client/priced", () => ({
  PricedLines: () => null }));
vi.mock("../src/server/api-call", async () => {
  const k = await import("./home-orders-kit");
  const { home } = await import("@payroll/marketing-client-api");
  return { readApi: async (route: unknown) => route === home
    ? { ok: true, value: { firstName: "Noor",
      waiting: k.state.asks.length, openQuestions: 0,
      setup: { done: 6, of: 6 }, targets: [] } }
    : k.state.orders === null
      ? { ok: false, code: "unavailable", message: "x" }
      : { ok: true, value: { orders: k.state.orders } } };
});

import ClientHome from "../src/app/client/page";
import Waiting from "../src/app/client/waiting/page";
import Orders from "../src/app/client/orders/page";
import Plan from "../src/app/client/plan/page";

const home = async () => html(await ClientHome());
const banner = async () => {
  const h = part(await home(), "home-status");
  return h.slice(0, h.indexOf('<h2 class="app-t-h2'));
};
const waiting = async () =>
  html(await Waiting({ searchParams: Promise.resolve({}) }));
const orders = async () => html(await Orders());

beforeEach(reset);

describe("1: an unpaid order the checkout refuses", () => {
  it.each(["awaiting-payment", "payment-failed"])(
    "%s reads received and never waiting for payment", async (s) => {
      state.orders = [row("o1", { state: s, stage: "received" })];
      const h = words(await orders());
      expect(h).toContain("Received");
      expect(h).not.toMatch(/Waiting for payment|did not go through/);
    });
  it("still says a paid order is paid", async () => {
    state.orders = [row("o1")];
    expect(words(await orders())).toContain("Paid");
  });
});

describe("2: the steps of every order", () => {
  const older = () => {
    state.orders = [row("new"), row("old")];
    state.steps = { old: step("approve", "/client/job/J-old") };
  };
  it("home names the older order's approval", async () => {
    older();
    const h = await banner();
    expect(h).not.toContain("all caught up");
    expect(h).toContain('href="/client/job/J-old"');
  });
  it("waiting lists it", async () => {
    older();
    const h = await waiting();
    expect(h).not.toContain('data-testid="nothing-waits"');
    expect(h).toContain('href="/client/job/J-old"');
  });
  it("waiting lists the newest order's step", async () => {
    state.orders = [row("new")];
    state.steps = { new: step("pick", "/client/job/J-new/concepts") };
    const h = await waiting();
    expect(h).not.toContain('data-testid="nothing-waits"');
    expect(h).toContain('href="/client/job/J-new/concepts"');
  });
  it("counts several on the home and its tile", async () => {
    state.orders = [row("new"), row("old")];
    state.steps = { new: step("pick", "/client/job/J-new/concepts"),
      old: step("approve", "/client/job/J-old") };
    const h = await home();
    expect(words(h)).toContain("2 things wait");
    expect(part(h, "home-status")).toContain('href="/client/waiting"');
  });
  it("counts a payment once, with its own card", async () => {
    state.orders = [row("o1", { state: "awaiting-payment" })];
    state.payable = { o1: true };
    state.steps = { o1: step("payment", "/checkout/C-1?order=o1") };
    expect(await banner()).toContain("Waiting for payment");
    const h = await waiting();
    expect(h.match(/href="\/checkout\/C-1\?order=o1"/g)).toHaveLength(1);
  });
  it("counts a brief asked for in the queue once", async () => {
    state.orders = [row("o1")];
    state.asks = [{ type: "document", id: "client-brief/1",
      artifact: "client-brief", name: "Brief", version: 1,
      date: "2027-01-01", body: {}, tier: false }];
    state.steps = { o1: step("brief-confirm", "/client/brief") };
    expect(words(await banner())).not.toContain("things wait");
  });
});

describe("a payment no page takes", () => {
  it("is not named as the client's step", async () => {
    state.orders = [row("o1", { state: "awaiting-payment",
      stage: "received" })];
    state.steps = { o1: step("payment", null) };
    const h = await banner();
    expect(h).toContain('data-state="clear"');
    expect(words(h)).toContain("We have not started yet");
  });
});

describe("3: orders that cannot be read", () => {
  it("home says so, with a way to try again", async () => {
    state.orders = null;
    const h = await home();
    expect(h).toContain('data-testid="orders-unread"');
    expect(part(h, "orders-unread")).toMatch(/href="[^"]*\/client"/);
    expect(words(h)).not.toContain("all caught up");
    expect(words(h)).not.toContain("Your first order starts here");
  });
  it("waiting says so, never that nothing waits", async () => {
    state.orders = null;
    const h = await waiting();
    expect(h).toContain('data-testid="orders-unread"');
    expect(part(h, "orders-unread")).toMatch(/href="[^"]*\/client\/waiting"/);
    expect(h).not.toContain('data-testid="nothing-waits"');
  });
});

describe("5: one step", () => {
  it("the button names the step", async () => {
    state.orders = [row("o1")];
    state.steps = { o1: step("approve", "/client/job/J-o1") };
    const h = await banner();
    const link = h.slice(h.indexOf('href="/client/job/J-o1"'));
    expect(words(`<a ${link.slice(0, link.indexOf("</a>"))}`))
      .not.toContain("See what waits");
    expect(link.slice(0, link.indexOf("</a>"))).toContain("<span");
  });
});

describe("6: the newest order closed for silence", () => {
  it("is said, with what to do", async () => {
    state.orders = [row("o1", { stage: "closed" })];
    state.ended = { o1: "closed" };
    const h = await banner();
    expect(words(h)).toContain("Closed: no reply for 30 days");
    expect(words(h)).not.toContain("all caught up");
    expect(h).toContain('href="/client/plan"');
  });
  it("is still said beside something else that waits", async () => {
    state.orders = [row("o1", { stage: "closed" }), row("old")];
    state.ended = { o1: "closed" };
    state.steps = { old: step("approve", "/client/job/J-old") };
    expect(words(await banner())).toContain("Closed: no reply");
  });
});

describe("the pages keep their cards", () => {
  it("waiting lists the website documents and the payment", async () => {
    state.docs = true;
    state.orders = [row("o1", { state: "awaiting-payment" })];
    state.payable = { o1: true };
    const h = await waiting();
    expect(h).toContain('href="/client/documents"');
    expect(h).toContain('href="/checkout/C-1?order=o1"');
  });
  it("plan links to the payment of an owed order", async () => {
    state.orders = [row("o1", { state: "awaiting-payment",
      period: { start: "2027-01-01", end: "2027-01-30" } })];
    state.payable = { o1: true };
    expect(await html(await Plan())).toContain('data-testid="plan-pay"');
  });
});

describe("an order whose money is held", () => {
  it("is said so on home, orders and plan", async () => {
    const why = "We have your payment. Our team is checking it.";
    state.orders = [row("o1", { state: "awaiting-payment",
      stage: "received" })];
    state.held = { o1: why };
    for (const h of [await home(), await orders(),
      await html(await Plan())]) {
      expect(words(h)).toContain(why);
      expect(words(h)).not.toMatch(/Waiting for payment|unpaid/i);
    }
  });
});

describe("the home's list of what comes next", () => {
  const PAY = /pay in full|Now and next/i;
  const placed = (held: Record<string, string>) => {
    state.orders = [row("o1", { state: "awaiting-payment",
      stage: "received", job: null })];
    state.payable = { o1: !held["o1"] };
    state.held = held;
    state.timeline = { order: "o1", entries: [
      { step: "order-placed", at: "2026-12-20T09:00:00.000Z" },
      { step: "brief-signed", at: "2026-12-20T10:00:00.000Z" }] };
  };
  it("asks an unpaid order for its payment, as before", async () => {
    placed({});
    expect(words(await home())).toMatch(PAY);
  });
  it("names no pay step and no pay link while money is held", async () => {
    placed({ o1: "We have your payment. Our team is checking it." });
    const page = await home();
    expect(words(page)).not.toMatch(PAY);
    expect(page).not.toContain("/checkout/");
  });
});
