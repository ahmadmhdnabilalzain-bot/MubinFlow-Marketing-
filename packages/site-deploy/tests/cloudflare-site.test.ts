// The site's server part: what it refuses, and that a site whose stage
// was never set loses no enquiry. D1 itself is proven on the local
// Cloudflare runtime (proof/site-worker.mjs).
import { describe, expect, test } from "vitest";
import { createSiteWorker, type Env } from "../src/adapters/cloudflare-site";

const worker = createSiteWorker({ events: {
  marketing_start_clicked: ["language"] },
values: { language: ["en", "ar"] }, form: { id: "contact" } });

const bumped: unknown[] = [];
const COUNTS = { prepare: (sql: string) => ({ bind: (...v: unknown[]) => ({
  all: async () => ({ results: [] }),
  run: async () => {
    if (sql.startsWith("INSERT INTO counts")) bumped.push(v[0]);
    return { meta: { changes: 1 } };
  } }) }) };
const send = (path: string, env: Partial<Env>, init: RequestInit = {}) =>
  worker.fetch(new Request(`https://demo.example${path}`,
    { method: "POST", body: "language=en&event=marketing_start_clicked",
      ...init }), { COUNTS, ...env });

describe("the site's server part", () => {
  test("a stage never set refuses the form, so nothing is lost",
    async () => {
      expect((await send("/api/forms/contact", {})).status).toBe(503);
    });
  test("only the two paths, only posts, only from the site itself",
    async () => {
      expect((await send("/api/other", {})).status).toBe(404);
      expect((await send("/api/count", {},
        { method: "GET", body: null })).status).toBe(405);
      expect((await send("/api/count", {}, { headers: {
        origin: "https://elsewhere.example" } })).status).toBe(403);
    });
  test("a preview click is kept apart, marked TEST", async () => {
    bumped.length = 0;
    expect((await send("/api/count", { STAGE: "preview" })).status)
      .toBe(204);
    expect(String(bumped[0])).toMatch(/^TEST .*\|language=en$/);
  });
});

// review: what a visitor can send, and what a missing setting does
const delivered: unknown[] = [];
const mail = { deliver: async (...a: unknown[]) => {
  delivered.push(a); return { ok: true as const, ref: "r" }; } };
const contact = createSiteWorker({ events: {
  contact_request_sent: ["product", "language"],
  marketing_start_clicked: ["language"] },
values: { language: ["en", "ar"], product: ["marketing"] },
form: { id: "contact", client: "demo-site",
  business: { en: "Demo", ar: "العرض" }, languages: ["en", "ar"],
  action: "/api/forms/contact", phone: "optional", message: "optional",
  destination: "inbox" } as never }, () => mail);
const HOLD_KEYS = { get: async () => null, put: async () => {},
  delete: async () => {} };

const enquiry = (over: Record<string, string> = {}) => new URLSearchParams({
  formId: "contact", lang: "ar", submissionId: "test-0000-0001",
  name: "TEST", email: "test@demo.example", message: "TEST", website: "",
  product: "marketing", kind: "demo", consent: "yes",
  openedAt: String(Date.now() - 60_000), filledMs: "60000",
  consentAt: String(Date.now() - 5_000), ...over }).toString();
const form = (env: Partial<Env>, body = enquiry()) => contact.fetch(
  new Request("https://demo.example/api/forms/contact", { method: "POST",
    body, headers: { "cf-connecting-ip": "203.0.113.9",
      "content-type": "application/x-www-form-urlencoded" } }),
  { COUNTS, ...env });
const broken = { prepare: () => { throw new Error("no such table"); } };

describe("abuse and missing settings", () => {
  test("a delivered enquiry stays delivered when counting fails",
    async () => {
      expect((await form({ STAGE: "preview", COUNTS: broken })).status)
        .toBe(200);
    });
  test("the longest Arabic message the form takes is accepted",
    async () => {
      const res = await form({ STAGE: "preview" },
        enquiry({ message: "ب".repeat(1900) }));
      expect(res.status).toBe(200);
    });
  test("a huge body is refused", async () => {
    expect((await form({ STAGE: "preview" }, "a=" + "x".repeat(70_000)))
      .status).toBe(400);
  });
  test("a live site without its rate limit takes no enquiry", async () => {
    delivered.length = 0;
    expect((await form({ STAGE: "live" })).status).toBe(503);
    expect(delivered).toEqual([]);
    const LIMIT = { limit: async () => ({ success: true }) };
    expect((await form({ STAGE: "live", LIMIT, HOLD_KEYS,
      SITE_FORM_INBOX: "inbox@demo.example" })).status).toBe(200);
  });
  test("one connection over the limit is told to wait", async () => {
    const keys: string[] = [];
    const LIMIT = { limit: async ({ key }: { key: string }) => {
      keys.push(key); return { success: false }; } };
    expect((await form({ STAGE: "preview", LIMIT })).status).toBe(429);
    expect(keys).toEqual(["203.0.113.9"]);
  });
  test("a subject or type the form never offers is refused", async () => {
    for (const bad of [{ product: "x\nName: forged" },
      { kind: "y".repeat(500) }]) {
      expect((await form({ STAGE: "preview" }, enquiry(bad))).status)
        .toBe(422);
    }
  });
  test("a click id is short and plain, or it is not kept", async () => {
    const res = await send("/api/count", { STAGE: "preview" }, {
      body: "language=en&event=marketing_start_clicked&sendId="
        + "z".repeat(5_000) });
    expect(res.status).toBe(422);
  });
});

test("a product the site does not sell is refused", async () => {
  const res = await form({ STAGE: "preview" },
    enquiry({ product: "something-else" }));
  expect(res.status).toBe(422);
});

describe("clicks and clocks", () => {
  test("clicks are capped for the whole site, reading no address",
    async () => {
      const keys: string[] = [];
      const CLICKS = { limit: async ({ key }: { key: string }) => {
        keys.push(key); return { success: false }; } };
      expect((await send("/api/count", { STAGE: "preview", CLICKS }))
        .status).toBe(429);
      expect(keys).toEqual(["click:site"]);
      expect((await send("/api/count", { STAGE: "live" })).status)
        .toBe(503);
    });
  test("a visitor whose clock is wrong can still send", async () => {
    const off = String(Date.now() + 3 * 86_400_000);
    const res = await form({ STAGE: "preview" },
      enquiry({ openedAt: off, consentAt: off, filledMs: "60000" }));
    expect(res.status).toBe(200);
  });
});

test("a send faster than a person types is delivered, and marked",
  async () => {
    delivered.length = 0;
    const LIMIT = { limit: async () => ({ success: true }) };
    expect((await form({ STAGE: "live", LIMIT, HOLD_KEYS,
      SITE_FORM_INBOX: "inbox@demo.example" },
    enquiry({ filledMs: "200" }))).status).toBe(200);
    expect(JSON.stringify(delivered)).toContain("Please check: ");
  });
