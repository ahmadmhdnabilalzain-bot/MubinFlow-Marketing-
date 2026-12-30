// A card that fails, through the route Stripe calls, signed as Stripe
// signs: the client is told in one held sentence, the order stays
// unpaid, the same page is paid again, and the third failure tells the
// Account Manager once. Stripe's own API is a stand-in.
import { createHmac } from "node:crypto";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { marketingPeriodOrderId, marketingPeriodFrom }
  from "@payroll/contract";
import held from "../../../org/client-arabic/held.json";
import { pgRecords } from "../../../packages/host-prod/src/kv";
import { world, type SignupWorld } from "../src/server/signup-world";
import { noticeLines } from "../src/lib/notice-lines";
import { uaeDayAt } from "../src/lib/uae-day";
import { seedBrief } from "./job-world";
import { ENV, prodKit } from "./prod-kit";

const h = vi.hoisted(() => ({ world: undefined as unknown }));
vi.mock("../src/server/signup", () => ({
  signupWorld: async () => h.world, clientWorld: async () => h.world }));
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals();
  delete (globalThis as { __signup?: unknown }).__signup; });

const CLIENT = "kestrel-bakery";
const SENTENCE = (held.lines as Record<string, Record<string, string[]>>)
  ["payment"]?.["card-failed"]?.join("") ?? "no such held line";

/** Stripe's session API: one page for one idempotency key. */
function stripeStandIn() {
  const pages = new Map<string, number>();
  vi.stubGlobal("fetch", async (_u: string, o: { headers:
    Record<string, string> }) => {
    const key = o.headers["idempotency-key"];
    if (!key) throw new Error("no idempotency key");
    if (!pages.has(key)) pages.set(key, pages.size + 1);
    const id = `cs_test_${pages.get(key)}`;
    return new Response(JSON.stringify({ id,
      url: `https://checkout.stripe.test/${id}` }));
  });
}

async function setUp() {
  const file = path.join(mkdtempSync(path.join(tmpdir(), "pr-")),
    "prices.json");
  writeFileSync(file, JSON.stringify({ website: "2500.00" }));
  vi.stubEnv("MARKETING_PRICES_FILE", file);
  vi.stubEnv("MARKETING_PAYMENTS", "1");
  vi.stubEnv("MARKETING_SIGNUP_DEMO_TIERS", "1");
  stripeStandIn();
  const { kit, db } = await prodKit();
  const w: SignupWorld = await world(kit);
  h.world = w;
  const store = kit.ports.store, at = new Date().toISOString();
  await store.create("operator-own", "client-number", { client:
    "operator-own", n: 12, owner: CLIENT, at });
  await store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0012", strict: true, createdAt: at });
  await store.create(CLIENT, "signup-account", { client: CLIENT,
    business: "Kestrel Bakery", email: "owner@kestrel.example",
    mobile: "+971500000000", createdAt: at });
  const day = uaeDayAt();
  const c = await w.flow.choose(CLIENT, "lean", { start: day, days: 45 },
    "website");
  if (!c.ok || !c.job) throw new Error("no order");
  const order = marketingPeriodOrderId(CLIENT,
    marketingPeriodFrom(day, 45)!);
  await seedBrief(kit, c.job, order);
  const link = async () => {
    const r = await w.flow.pay(CLIENT, order,
      { success: "https://a.test/ok", cancel: "https://a.test/no" });
    if (!r.ok) throw new Error(`${r.code}: ${r.message}`);
    return r.url;
  };
  return { w, db, order, link, records: pgRecords(db,
    () => new Date().toISOString()) };
}
type Set = Awaited<ReturnType<typeof setUp>>;

/** A signed call-back, as Stripe posts it to the route. */
async function post(type: string, id: string, object: object) {
  const { POST } = await import("../src/app/api/pay/callback/route");
  const body = JSON.stringify({ id, type, data: { object } });
  const t = Math.floor(Date.now() / 1000);
  const v1 = createHmac("sha256", ENV.HOOK).update(`${t}.${body}`)
    .digest("hex");
  return POST(new Request("https://a.test/api/pay/callback", {
    method: "POST", body,
    headers: { "stripe-signature": `t=${t},v1=${v1}` } }));
}
const declined = (s: Set, id: string) => post(
  "payment_intent.payment_failed", id, { id: `pi_${id}`,
    amount: 250_000, currency: "aed",
    metadata: { client: CLIENT, order: s.order } });

const order = async (s: Set) =>
  (await s.w.book.order(CLIENT, s.order))!;
const units = async (s: Set) => (await s.db.query(
  "select kind from queue_units where kind = 'website-order-start'"))
  .rows.length;
const matters = async (s: Set) => (await s.records.list<{ kind: string;
  seat: string }>("senior-queue")).map((x) => x.value)
  .filter((m) => m.kind === "card-failed-thrice");

describe("a card that fails", () => {
  it("is one held sentence; the order waits, unpaid", async () => {
    const s = await setUp();
    await s.link();
    expect((await declined(s, "evt_1")).status).toBe(200);
    const o = await order(s);
    expect(o.state).toBe("payment-failed");
    expect(o.paidAt).toBeUndefined();
    expect(o.notices.map((n) => n.text)).toEqual([SENTENCE]);
    expect(SENTENCE).toMatch(/^[^.!?]+\.$/);
    expect(SENTENCE).not.toMatch(/[\u0600-\u06FF]/);
    expect(await units(s)).toBe(0);
    expect((await s.w.spend(CLIENT)).ok).toBe(false);
  }, 60_000);
  it("leaves the same link working, and it can then be paid",
    async () => {
      const s = await setUp();
      const first = await s.link();
      await declined(s, "evt_1");
      expect(await s.link()).toBe(first);
      await declined(s, "evt_2");
      expect(await s.link()).toBe(first);
      expect((await post("checkout.session.completed", "evt_3", {
        id: "cs_test_1", payment_status: "paid", amount_total: 250_000,
        currency: "aed",
        metadata: { client: CLIENT, order: s.order } })).status).toBe(200);
      expect((await order(s)).state).toBe("paid");
      expect(await units(s)).toBe(1);
    }, 60_000);
  it("drops the no-work line once the money lands", async () => {
    const s = await setUp();
    await s.link();
    await declined(s, "evt_1");
    await post("checkout.session.completed", "evt_2", { id: "cs_test_1",
      payment_status: "paid", amount_total: 250_000, currency: "aed",
      metadata: { client: CLIENT, order: s.order } });
    expect((await order(s)).notices.map((n) => n.kind)).toEqual(["paid"]);
  }, 60_000);
  it("tells the Account Manager at the third failure, once", async () => {
    const s = await setUp();
    await s.link();
    await declined(s, "evt_1");
    await declined(s, "evt_2");
    await declined(s, "evt_2"); // the same event again is no failure
    expect(await matters(s)).toEqual([]);
    await declined(s, "evt_3");
    expect(await matters(s)).toMatchObject([{ seat: "account-manager" }]);
    const was = await matters(s);
    await declined(s, "evt_4");
    await declined(s, "evt_3");
    expect(await matters(s)).toEqual(was);
    expect(noticeLines((await order(s)).notices)).toEqual([SENTENCE]);
  }, 60_000);
});
