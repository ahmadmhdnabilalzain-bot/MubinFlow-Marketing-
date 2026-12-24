// The home banner reads the same counts as the tiles under it: it
// says something waits only when "What waits for me" is above 0, and
// open questions are named as questions.
import { prerender } from "react-dom/static";
import { beforeEach, describe, expect, it, vi } from "vitest";

const hoisted = vi.hoisted(() => ({
  lang: { value: "en" as "en" | "ar" }, counts: { waiting: 0, open: 0 },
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
  adsShownFor: async () => false }));
vi.mock("../src/server/api-call", async () => {
  const { home } = await import("@payroll/marketing-client-api");
  return { readApi: async (route: unknown) => ({ ok: true as const,
    value: route === home ? { firstName: "Noor",
      waiting: hoisted.counts.waiting,
      openQuestions: hoisted.counts.open,
      setup: { done: 6, of: 6 }, targets: [] }
      : { orders: [] } }) };
});
import ClientHome from "../src/app/client/page";

/** The banner card alone, as the client reads it. */
const banner = async (waiting: number, open: number) => {
  hoisted.counts.waiting = waiting;
  hoisted.counts.open = open;
  const { prelude } = await prerender((await ClientHome()) as never);
  const html = await new Response(prelude as never).text();
  const from = html.indexOf('data-testid="home-status"');
  return html.slice(from, html.indexOf('aria-labelledby="figures-h"', from));
};

describe("the home banner and the tiles", () => {
  beforeEach(() => { hoisted.lang.value = "en"; });
  it("says something waits when the tile counts it", async () => {
    const h = await banner(2, 1);
    expect(h).toContain('data-state="needs"');
    expect(h).toContain("2 things wait for you");
    expect(h).toContain("2 approvals");
    expect(h).toContain('href="/client/waiting"');
  });
  it.each(["en", "ar"] as const)("names open questions as such (%s)",
    async (lang) => {
      hoisted.lang.value = lang;
      const h = await banner(0, 3);
      expect(h).toContain('data-state="ask"');
      expect(h).toContain(lang === "en" ? "Questions for you" : "أسئلة لك");
      expect(h).not.toContain(lang === "en" ? "Something waits"
        : "هناك ما ينتظرك");
      // the old address only sends on to the set-up, which asks none
      expect(h).toContain('href="/client/chat"');
    });
  it("leads from the questions tile to the chat", async () => {
    hoisted.counts.open = 2;
    const { prelude } = await prerender(await ClientHome());
    const page = await new Response(prelude as never).text();
    expect(page).not.toContain('href="/client/questions"');
    const count = page.indexOf('data-testid="questions-count"');
    const tile = page.slice(page.lastIndexOf("href=", count), count);
    expect(tile.startsWith('href="/client/chat"')).toBe(true);
  });
  it("is clear with nothing waiting and nothing asked", async () => {
    const h = await banner(0, 0);
    expect(h).toContain('data-state="clear"');
    expect(h).not.toContain("href=");
  });
});
