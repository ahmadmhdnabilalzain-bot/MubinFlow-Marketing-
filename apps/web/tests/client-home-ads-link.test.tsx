// The client home links the ads figures page where the ads service
// shows (LEDGER 4un), in both languages, and only there.
import { prerender } from "react-dom/static";
import { beforeEach, describe, expect, it, vi } from "vitest";

const hoisted = vi.hoisted(() => ({
  lang: { value: "en" as "en" | "ar" }, ads: { value: true },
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
    getTranslations: async (ns: string) => make(ns),
  };
});
vi.mock("../src/server/seat", () => ({
  requireClientPerson: async () => ({ client: "C-0042", person: "p-1",
    role: "client-owner", reader: "client" as const }),
}));
// what each order can do now is its own module's business
vi.mock("../src/server/data/order-truth", () => ({
  truthOf: async (_s: unknown, _c: string,
    orders: { id: string; state: string }[]) => new Map(orders.map((o) =>
    [o.id, { payable: o.state !== "paid", step: null }])),
  payableNow: async (_c: string, _o: string, state: string) =>
    state !== "paid" }));
vi.mock("../src/server/data/mine-timeline", () => ({
  timelineOfClient: async () => ({ ok: true,
    value: { entries: [], website: false, pay: false } }) }));
// no work pictures here: tests/home-month.test.ts reads them
vi.mock("../src/server/data/home-month", async (real) => ({
  ...await real<typeof import("../src/server/data/home-month")>(),
  homeMonth: async () => ({ ok: true, value: [] }),
  businessOf: async () => null,
  homeTrend: async () => ({ ok: true, value: null }),
}));
vi.mock("../src/server/ads-figures", () => ({
  adsShownFor: async () => hoisted.ads.value }));
vi.mock("../src/server/api-call", async () => {
  const { home } = await import("@payroll/marketing-client-api");
  return { readApi: async (route: unknown) => ({ ok: true as const,
    value: route === home ? { firstName: "Noor", waiting: 0,
      openQuestions: 0, setup: { done: 1, of: 6 }, targets: [] }
      : { orders: [] } }) };
});
import ClientHome from "../src/app/client/page";

const render = async () => {
  const { prelude } = await prerender((await ClientHome()) as never);
  return new Response(prelude as never).text();
};

describe("the client home and the ads figures", () => {
  beforeEach(() => { hoisted.lang.value = "en"; hoisted.ads.value = true; });
  it.each(["en", "ar"] as const)("links the page where ads show (%s)",
    async (lang) => {
      hoisted.lang.value = lang;
      const h = await render();
      expect(h).toContain('href="/client/ads-figures"');
      expect(h).toContain(lang === "en" ? "Ads figures"
        : "أرقام الإعلانات");
    });
  it("shows no link to a client without the ads service", async () => {
    hoisted.ads.value = false;
    const h = await render();
    expect(h).toContain("Noor"); // the home page itself was drawn
    expect(h).toContain('href="/client/');
    expect(h).not.toContain("/client/ads-figures");
  });
});
