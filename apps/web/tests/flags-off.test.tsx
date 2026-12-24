// LEDGER 4qp, 4qq, 4qs: with the operator UI and payments switched
// off, no client page shows a price, a pay link, an invoice link, an
// operator link or "our team will" wording, and the operator, checkout,
// invoice and call-back routes answer 404. The code behind them stays
// (the other tests run with the switches on, their development
// default).
import { prerender } from "react-dom/static";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

afterEach(() => { vi.unstubAllEnvs(); }); // a failed test must not leak

const hoisted = vi.hoisted(() => ({
  lang: { value: "en" as "en" | "ar" },
}));

vi.mock("next-intl/server", async () => {
  const msgs = {
    en: (await import("../src/messages/en.json")).default,
    ar: (await import("../src/messages/ar.json")).default,
  };
  const dig = (o: unknown, path: string): unknown => path.split(".")
    .reduce<unknown>((a, k) => (a as Record<string, unknown> | undefined)
      ?.[k], o);
  const fill = (s: string, p: Record<string, unknown> = {}) =>
    s.replace(/\{(\w+)[^}]*\}/g, (_, k) => String(p[k] ?? ""));
  const make = (ns: string) => {
    const root = () => dig(msgs[hoisted.lang.value], ns);
    const t = (k: string, p?: Record<string, unknown>) => {
      const v = dig(root(), k);
      return typeof v === "string" ? fill(v, p) : `${ns}.${k}`;
    };
    t.has = (k: string) => typeof dig(root(), k) === "string";
    return t;
  };
  return {
    getLocale: async () => hoisted.lang.value,
    getTranslations: async (ns: string | { namespace: string }) =>
      make(typeof ns === "string" ? ns : ns.namespace),
  };
});

vi.mock("../src/server/seat", () => ({
  requireClientPerson: async () => ({ client: "C-0042", person: "p-1",
    role: "client-owner", reader: "client" as const,
    signer: { name: "Noor Owner", role: "client-owner" } }),
}));
vi.mock("../src/app/client/actions", () => Object.fromEntries(
  ["saveBusiness", "saveFiles", "saveAnswers", "savePlatforms",
    "saveContent", "saveBudgets", "savePeople", "saveChoices",
    "decideDocument", "sayNo",
    "askRevision", "approvePiece", "disconnectPlatform"].map((n) =>
    [n, async () => undefined])));
vi.mock("../src/lib/line-text", () => ({
  lineNamer: async () => (d: string) => d,
}));

const piece = { id: "P-1", platform: "instagram", kind: "image",
  words: "Fresh bread every morning.", media: [], dueAt: "2026-12-20",
  state: "waiting", version: 1, returned: [] };
const line = (description: string, kind = "content") => ({ kind,
  description, quantity: 12, unitFils: 4_000, netFils: 48_000,
  taxNote: false });
const order = { id: "o-1", tier: "standard",
  period: { start: "2026-12-20", end: "2027-02-02", days: 45 },
  state: "paid", lines: [line("picture post on instagram")],
  netFils: 48_000, grossFils: 48_000, creditFils: 0 };
const tier = { tier: "standard", lines: [line("reel on tiktok, 15 seconds"),
  line("SEO and GEO", "service")], netFils: 96_000,
grossFils: 96_000 };
const ok = <T,>(value: T) => ({ ok: true as const, value });

vi.mock("../src/server/api-call", async () => {
  const { home, orders } = await import("@payroll/marketing-client-api");
  return { readApi: async (run: unknown) => run === home
    ? { ok: true as const, value: { firstName: "Noor", waiting: 1,
      openQuestions: 1, setup: { done: 2, of: 6 }, targets: [] } }
    : run === orders ? { ok: true as const, value: { orders: [{
      id: "o-1", tier: "standard", period: { start: "2026-12-20",
        end: "2027-02-02" }, state: "paid", stage: "in-progress",
      job: "C-0042-J001" }] } }
      : { ok: false as const, code: "refused", message: "x" } };
});
vi.mock("../src/server/data/mine-money", () => ({
  moneyOf: async () => ok({ orders: [order],
    invoices: [{ number: "INV-2026-0001", issuedOn: "2026-12-01",
      grossFils: 48_000, order: "o-1" }] }),
  offeredTiers: async () => ok({ version: 1, tiers: [tier] }),
  priced: async () => [tier],
}));
vi.mock("../src/server/api-call", () => ({
  readApi: async (route: unknown) => ({ ok: true as const,
    value: route === (await import("@payroll/marketing-client-api")).home
      ? { firstName: "Noor", waiting: 0,
      openQuestions: 0, setup: { done: 1, of: 4 }, targets: [] }
      : { orders: [{ id: "o-1", tier: "standard",
        period: { start: "2026-12-20", end: "2027-02-02" },
        state: "paid", stage: "in-progress", job: null }] } }),
}));
vi.mock("../src/server/data/mine-ask", () => ({
  asksOf: async () => ok([
    { type: "piece", action: "a-1", hash: "h", why: "", post: piece },
    { type: "other", action: "a-2", hash: "h", what: "x", why: "" },
    { type: "document", id: "d-1", artifact: "agency-recommendation",
      name: "Recommendation", version: 1, move: "approve", tier: true,
      date: "2026-12-10", why: "", body: { summary: "Three options.",
        tiers: [{ tier: "standard", contentForPeriod: "960.00",
          boostingForPeriod: "0.00", plan: [], leavesOut: [] }] } },
  ]),
  pieceShown: async () => ok({ post: piece, paid: true }),
}));
vi.mock("../src/server/data/mine-questions", () => ({
  questionsOf: async () => ok({ version: 1, unanswered: 1,
    groups: [{ group: "business", questions: [{ field: "f", ask: "What do"
      + " you sell?", why: "So the plan fits.", waits: [], answer: "" }] }] }),
}));
vi.mock("../src/server/data/mine-figures", () => ({
  figuresOf: async () => ok({ targets: [] }),
}));
vi.mock("../src/server/data/mine-setup", () => ({
  setupOf: async () => ok({ period: "2026-12-01-31d",
    steps: { business: true, files: true, platforms: true, content: true,
      budgets: true, people: true },
    business: { en: "Bakes", ar: "مخابز", sector: "food",
      languages: ["en"], where: "Dubai" },
    files: [], website: "", notes: "", links: [], connections: [],
    content: { mode: "boxes", kinds: ["image"] },
    budgets: { contentCreating: "1000.00", boostingAndOthers: "0.00" },
    choices: { considerArabic: false },
    replies: "client", silence: null }),
}));
vi.mock("../src/server/host", () => ({ kit: async () => ({}) }));
// what each order can do now is its own module's business
vi.mock("../src/server/data/order-truth", () => ({
  truthOf: async (_s: unknown, _c: string,
    orders: { id: string; state: string }[]) => new Map(orders.map((o) =>
    [o.id, { payable: o.state !== "paid", step: null }])),
  payableNow: async (_c: string, _o: string, state: string) =>
    state !== "paid" }));
vi.mock("../src/server/data/mine-timeline", () => ({
  timelineOfClient: async () => ok({ website: true, pay: false,
    entries: [{ step: "order-placed",
      at: "2026-12-01T09:00:00.000Z", href: null }] }) }));
// no work pictures here: tests/home-month.test.ts reads them
vi.mock("../src/server/data/home-month", async (real) => ({
  ...await real<typeof import("../src/server/data/home-month")>(),
  homeMonth: async () => ({ ok: true, value: [] }),
  businessOf: async () => null,
  homeTrend: async () => ({ ok: true, value: null }),
}));
vi.mock("../src/server/ads-figures", () => ({
  adsShownFor: async () => false }));

import { NextRequest } from "next/server";
import en from "../src/messages/en.json";
import ar from "../src/messages/ar.json";
import { proxy } from "../src/proxy";
import { paymentsOn, switchedOff } from "../src/server/flags";
import CheckoutLayout from "../src/app/checkout/layout";
import InvoicesLayout from "../src/app/invoices/layout";
import { POST as callback } from "../src/app/api/pay/callback/route";
import { GET as invoicePdf } from
  "../src/app/invoices/[client]/[number]/route";
vi.mock("../src/server/signup", () => ({ signupWorld: async () => ({}) }));
vi.mock("../src/server/signup-seat", () => ({
  seatOrNull: async () => ({ why: "none" }) }));
vi.mock("../src/components/shell", () => ({ Shell: () => null }));
import ClientHome from "../src/app/client/page";
import Plan from "../src/app/client/plan/page";
import Orders from "../src/app/client/orders/page";
import Waiting from "../src/app/client/waiting/page";
import Setup from "../src/app/client/setup/page";


const text = (html: string) => html.replace(/<[^>]*>/g, " ")
  .replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, "&")
  .replace(/&quot;/g, '"').replace(/\s+/g, " ");
const none = Promise.resolve({});
const screens: Record<string, () => Promise<unknown>> = {
  home: () => ClientHome(),
  plan: () => Plan(),
  orders: () => Orders(),
  waiting: () => Waiting({ searchParams: none }),
  ...Object.fromEntries(["business", "files", "platforms", "content",
    "budgets", "people"].map((s) => [`setup-${s}`, () => Setup({
    searchParams: Promise.resolve({ step: s }) })])),
};
const raw = async (name: string) => {
  const { prelude } = await prerender((await screens[name]!()) as never);
  return new Response(prelude as never).text();
};
const FORBIDDEN_HTML = [/\/checkout/, /\/invoices/, /\/operator/,
  /data-testid="(priced|priced-line|total|vat|invoice|card-invoice|pay-link)"/,
  /INV-2026-0001/, /480\.00/, /960\.00/];
const FORBIDDEN_WORDS = new RegExp("\\b(our team|a person will|"
  + "someone from|operator|invoices?|design team)\\b", "i");

describe("with payments off", () => {
  beforeEach(() => {
    hoisted.lang.value = "en";
    vi.stubEnv("MARKETING_PAYMENTS", "0");
  });
  afterEach(() => { vi.unstubAllEnvs(); });
  it.each(Object.keys(screens))("%s shows no price, pay, invoice or"
    + " operator link", async (name) => {
    for (const lang of ["en", "ar"] as const) {
      hoisted.lang.value = lang;
      const html = await raw(name);
      expect(text(html).length, name).toBeGreaterThan(20);
      for (const f of FORBIDDEN_HTML) {
        expect(html, `${name} ${lang} ${f}`).not.toMatch(f);
      }
      expect(text(html), name).not.toMatch(FORBIDDEN_WORDS);
    }
  });
  it("orders still lists the order, without its state or money",
    async () => {
      const html = await raw("orders");
      expect(html).toContain('data-testid="order"');
      expect(html).not.toContain('data-testid="no-invoices"');
    });
  it("the client words say agent, not a person, in both languages", () => {
    for (const m of [en, ar] as const) {
      const me = m.me as unknown as Record<string, Record<string, string>>;
      expect(me.agent?.sent).toBeTruthy();
      // 4rz: no client password is held, so no "login kept" words
      expect(me.agent?.stopped).toBeUndefined();
      expect(JSON.stringify(me.chat)).not.toMatch(/design team|فريق التصميم/);
    }
  });
});

describe("with the switches on (development) the money shows", () => {
  it("orders show the price and the invoice", async () => {
    vi.stubEnv("MARKETING_PAYMENTS", "1");
    const html = await raw("orders");
    expect(html).toContain('data-testid="invoice"');
    expect(html).toContain('data-testid="priced"');
    vi.unstubAllEnvs();
  });
});

describe("the switches decide the routes", () => {
  const E = (o: Record<string, string>) => ({ NODE_ENV: "production", ...o });
  it("production is off unless set, development is on unless set", () => {
    expect(paymentsOn(E({}))).toBe(false);
    expect(paymentsOn(E({ MARKETING_PAYMENTS: "1" }))).toBe(true);
    expect(paymentsOn({ NODE_ENV: "development",
      MARKETING_PAYMENTS: "0" })).toBe(false);
  });
  it.each(["/checkout/C-0042", "/checkout/hosted/s1", "/invoices/C-0042/INV-1",
    "/api/pay/callback"])("%s is off in production", (p) => {
    expect(switchedOff(p, E({}))).toBe(true);
    expect(switchedOff(p, E({ MARKETING_PAYMENTS: "1" }))).toBe(false);
  });
  it.each(["/client", "/client/orders", "/sign-in", "/api/file/C-1/x",
    "/operators-note"])("%s stays open", (p) => {
    expect(switchedOff(p, E({}))).toBe(false);
  });
  it("the proxy answers 404 for them and passes the rest", () => {
    vi.stubEnv("NODE_ENV", "production");
    const go = (p: string) => proxy(new NextRequest(`http://x${p}`));
    for (const p of ["/checkout/C-1", "/invoices/C-1/N",
      "/api/pay/callback"]) expect(go(p).status, p).toBe(404);
    expect(go("/client").status).toBe(200);
    vi.unstubAllEnvs();
  });
  it("the two layouts and the two route handlers refuse", async () => {
    vi.stubEnv("MARKETING_PAYMENTS", "0");
    expect(() => CheckoutLayout({ children: null })).toThrow();
    expect(() => InvoicesLayout({ children: null })).toThrow();
    const cb = await callback(new Request("http://x/api/pay/callback",
      { method: "POST", body: "{}" }));
    expect(cb.status).toBe(404);
    const pdf = await invoicePdf(new Request("http://x"), { params:
      Promise.resolve({ client: "C-0042", number: "INV-1" }) });
    expect(pdf.status).toBe(404);
    vi.unstubAllEnvs();
  });
});
