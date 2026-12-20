// LEDGER 4rm, 4rh: the support page. The FAQ is in plain words in
// English and formal Arabic, drawn only from the rules; the form takes
// a topic, an optional order and a message; a signed-in client finds
// their e-mail and orders filled in, a visitor gives an e-mail.
import { prerender } from "react-dom/static";
import { beforeEach, describe, expect, it, vi } from "vitest";
import en from "../src/messages/en.json";
import ar from "../src/messages/ar.json";

const hoisted = vi.hoisted(() => ({
  lang: { value: "en" as "en" | "ar" },
  seat: { value: null as null | Record<string, unknown> },
}));

vi.mock("next-intl/server", async () => {
  const msgs = {
    en: (await import("../src/messages/en.json")).default,
    ar: (await import("../src/messages/ar.json")).default,
  };
  const dig = (o: unknown, p: string): unknown => p.split(".")
    .reduce<unknown>((a, k) => (a as Record<string, unknown> | undefined)
      ?.[k], o);
  const make = (ns: string) => {
    const t = (k: string) => {
      const v = dig(dig(msgs[hoisted.lang.value], ns), k);
      return typeof v === "string" ? v : `${ns}.${k}`;
    };
    t.has = (k: string) => typeof dig(dig(msgs[hoisted.lang.value], ns),
      k) === "string";
    return t;
  };
  return { getLocale: async () => hoisted.lang.value,
    getTranslations: async (ns: string) => make(ns) };
});
vi.mock("../src/server/seat", () => ({
  currentSeat: async () => hoisted.seat.value }));
vi.mock("../src/server/data/support", () => ({
  supportPrefill: async () => ({ email: "noor@kestrel.example",
    orders: ["ord-9"] }) }));
vi.mock("../src/app/support/actions", () => ({
  sendSupport: async () => undefined }));
vi.mock("../src/app/actions", () => ({ setLocale: async () => undefined }));

import Support from "../src/app/support/page";

const page = async (q: Record<string, string> = {}) => {
  const el = await Support({ searchParams: Promise.resolve(q) });
  const { prelude } = await prerender(el as never);
  return new Response(prelude as never).text();
};
const plain = (h: string) => h.replace(/<[^>]*>/g, " ")
  .replace(/&#x27;/g, "'").replace(/\s+/g, " ");

beforeEach(() => { hoisted.lang.value = "en"; hoisted.seat.value = null; });

type Item = Record<string, string>;
const item = (m: typeof en, k: string) =>
  (m.support.faq as Record<string, Item>)[k]!;
const answerOf = (m: typeof en, k: string) => Object.entries(item(m, k))
  .filter(([n]) => n.startsWith("a")).map(([, v]) => v).join(" ");
describe("the FAQ", () => {
  const keys = Object.keys(en.support.faq);
  it("answers the rules, in both languages", () => {
    expect(keys).toHaveLength(14);
    expect(Object.keys(ar.support.faq)).toEqual(keys);
    for (const k of keys) {
      expect(Object.keys(item(ar, k))).toEqual(Object.keys(item(en, k)));
      for (const m of [en, ar]) {
        expect(item(m, k)["q"]!.length).toBeGreaterThan(5);
        expect(answerOf(m, k).length).toBeGreaterThan(20);
      }
    }
  });
  it("says the rules, with no figure, price or claim", () => {
    const all = keys.map((k) => answerOf(en, k)).join(" ");
    for (const w of ["Stripe", "pay first", "in advance", "five",
      "within minutes", "no third set", "within five minutes", "locked",
      "Two rounds", "at any time", "its own chat", "English and Arabic",
      "zip", "set-up guides", "do not sell domains", "forty-eight hours",
      "two revision rounds", "never approved by silence", "reminder",
      "thirty days", "no refund", "one-time code"]) {
      expect(all).toMatch(new RegExp(w, "i"));
    }
    for (const m of [en, ar]) {
      const s = JSON.stringify(m.support).replace(/"[\w-]+":/g, "");
      expect(s).not.toMatch(/\d/);
      expect(s).not.toMatch(/\bAI\b|artificial|الذكاء|Telr|certif|complian/i);
      expect(s).not.toMatch(/AED|درهم|\$|%/);
      expect(s).not.toMatch(/\bVAT\b|ضريبة/i);
    }
  });
  it("carries the no-refund answer in both languages (4no)", () => {
    expect(Object.keys(en.support.faq)).toContain("refund");
    expect(answerOf(en, "refund")).toMatch(/no credits and no refunds/i);
    expect(answerOf(ar, "refund")).toMatch(/لا نمنح أرصدة ولا نردّ/);
    expect(item(en, "refund")["q"]).toMatch(/refund/i);
  });
  it("keeps the Arabic formal: no dialect words", () => {
    const s = JSON.stringify(ar.support);
    expect(s).not.toMatch(/ايش|إيش|شو |وين|مو |دحين|عشان|لسه|هلأ/);
  });
});

describe("the page", () => {
  it("shows the FAQ and an empty form to a visitor", async () => {
    const h = await page();
    expect(h).toContain('data-testid="faq"');
    expect((h.match(/<details/g) ?? [])).toHaveLength(14);
    expect(h).toContain('data-testid="support-form"');
    expect(h).toContain('name="topic"');
    expect(h).toContain('name="message"');
    expect(h).not.toContain('name="order"');
    expect(h).not.toContain("readOnly");
    expect(h).toContain('href="/sign-in"');
    expect(plain(h)).toContain(en.support.faq.pay.q);
    expect(plain(h)).toContain(answerOf(en, "pay"));
  });
  it("offers the five topics", async () => {
    const h = plain(await page());
    for (const v of Object.values(en.support.topics)) {
      expect(h).toContain(v);
    }
    expect(Object.keys(en.support.topics)).toEqual(["complaint",
      "payment", "delivery", "account", "other"]);
  });
  it("links each launching service's own chat, by name", async () => {
    const h = await page();
    for (const id of ["website", "logo", "social-content", "seo-geo",
      "social-campaigns"]) {
      expect(h).toContain(`href="/start?service=${id}"`);
    }
    expect(h).not.toContain("service=ugc");
    expect(plain(h)).toContain("Website");
  });
  it("prefills a signed-in client's e-mail (read-only) and orders",
    async () => {
      hoisted.seat.value = { client: "kestrel-bakery",
        signer: { userId: "u1", name: "Noor", role: "client-owner" } };
      const h = await page();
      expect(h).toContain('value="noor@kestrel.example"');
      expect(h).toMatch(/readonly/i);
      expect(h).toContain('<option value="ord-9">ord-9</option>');
      expect(h).toContain('href="/client"');
    });
  it("says it is sent, or says what went wrong", async () => {
    const ok = await page({ r: "ok" });
    expect(ok).toContain('data-testid="sent"');
    expect(ok).not.toContain('data-testid="support-form"');
    const bad = plain(await page({ e: "bad-email" }));
    expect(bad).toContain(en.support.error["bad-email"]);
    expect(plain(await page({ e: "weird" })))
      .toContain(en.support.error.other);
  });
  it("renders in Arabic with the Arabic words", async () => {
    hoisted.lang.value = "ar";
    const h = plain(await page());
    expect(h).toContain(ar.support.title);
    expect(h).toContain(ar.support.faq.pay.q);
    expect(h).toContain(answerOf(ar, "pay"));
    expect(h).toContain(ar.support.topics.complaint);
    expect(h).not.toContain(en.support.faq.pay.q);
  });
});
