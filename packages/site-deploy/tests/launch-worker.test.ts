// The server part at go-live: the marked test request goes through the
// hold and is removed with nothing sent; the readiness answer says how
// many requests are stuck, so a failed alert mail hides nothing.
import { describe, expect, test } from "vitest";
import { createSiteWorker, type Env } from "../src/adapters/cloudflare-site";
import { d1Held, WARN_MS } from "../src/hold";
import { beat } from "../src/adapters/form-ready";
import { fakeD1, fakeKv } from "./fake-d1";

const spec = { id: "contact", client: "demo-site",
  business: { en: "Demo", ar: "Demo" }, languages: ["en", "ar"],
  action: "/api/forms/contact", phone: "off", message: "required",
  destination: "inbox" } as never;
const sent: unknown[] = [];
const mail = { deliver: async (...a: unknown[]) => {
  sent.push(a); return { ok: true as const, ref: "r" }; } };
const worker = createSiteWorker({ events: {
  contact_request_sent: ["language"] },
values: { language: ["en", "ar"] }, form: spec }, () => mail);

async function live(): Promise<Env> {
  const COUNTS = await fakeD1();
  await beat(COUNTS, Date.now());
  return { COUNTS, STAGE: "live", HOLD_KEYS: fakeKv(), LAUNCH_TEST: "k1",
    LIMIT: { limit: async () => ({ success: true }) },
    SITE_FORM_INBOX: "inbox@demo.example" };
}
const body = () => new URLSearchParams({ formId: "contact", lang: "en",
  submissionId: "launch-test-0001", name: "TEST launch check",
  email: "test@example.invalid", message: "TEST, removed at once",
  website: "", consent: "on", filledMs: "60000" }).toString();
const post = (env: Env, headers: Record<string, string>) => worker.fetch(
  new Request("https://demo.example/api/forms/contact", { method: "POST",
    body: body(), headers: {
      "content-type": "application/x-www-form-urlencoded", ...headers } }),
  env);
const rows = async (env: Env, table: string) => (await env.COUNTS
  .prepare(`SELECT * FROM ${table}`).bind().all()).results;

describe("the marked test request", () => {
  test("is accepted, held, removed, and never mailed", async () => {
    const env = await live();
    sent.length = 0;
    const r = await post(env, { "x-mf-launch-test": "k1" });
    expect(r.status).toBe(200);
    expect(sent).toEqual([]);
    expect(await rows(env, "held")).toEqual([]);
    const counts = await rows(env, "counts") as { key: string }[];
    expect(counts.every((c) => c.key.startsWith("TEST "))).toBe(true);
  });
  test("a wrong mark is an ordinary request", async () => {
    const env = await live();
    sent.length = 0;
    await post(env, { "x-mf-launch-test": "other" });
    expect(sent).toHaveLength(1);
  });
});

test("the readiness answer counts stuck requests, and no more",
  async () => {
    const env = await live();
    const store = d1Held(env.COUNTS, env.HOLD_KEYS!);
    await store.add({ idempotencyKey: "a1", to: "x@demo.example",
      subject: "s", text: "t" }, Date.now() - WARN_MS - 1000);
    const r = await worker.fetch(new Request(
      "https://demo.example/api/forms/contact"), env);
    expect(await r.json()).toMatchObject({ ready: true, overdue: 1 });
  });
