// Go-live refuses a site with a contact form until the site's own server
// part answers a test request, and takes it back off if the live address
// does not answer. The request stores nothing.
import { describe, expect, it } from "vitest";
import { createSiteWorker, type Env } from "../src/adapters/cloudflare-site";
import { formActions, formServerFaults } from "../src/form-server";
import type { Http } from "../src/http";
import { file } from "./kit";

const PAGE = '<form id="contact" class="ct-form" action="/api/forms/contact" '
  + 'method="post" data-handler="site-forms">';
const NOW = Date.now();
const writes: string[] = [];
const COUNTS = (beat: number | undefined) => ({ prepare: (sql: string) => ({
  bind: () => ({
    run: async () => { writes.push(sql); return { meta: { changes: 1 } }; },
    all: async () => ({ results: sql.includes("beat") && beat !== undefined
      ? [{ at: beat }] : [] }) }) }) });
const mail = { deliver: async () => ({ ok: true as const, ref: "r" }) };
const worker = createSiteWorker({ events: {}, values: {},
  form: { id: "contact" } }, () => mail);
const env = (over: Partial<Env> = {}): Env => ({ COUNTS: COUNTS(NOW),
  STAGE: "live", LIMIT: { limit: async () => ({ success: true }) },
  HOLD_KEYS: {} as never,
  SITE_FORM_INBOX: "inbox@demo.example", LAUNCH_TEST: "k1", ...over });
const through = (e: Env): Http => async (r) => {
  const res = await worker.fetch(new Request(r.url, { method: r.method,
    headers: r.headers }), e);
  return { status: res.status, headers: {},
    body: new Uint8Array(await res.arrayBuffer()) };
};
const faults = (e: Env, key: string | undefined = "k1") =>
  formServerFaults(through(e), "https://demo.example",
    ["/api/forms/contact"], key);

describe("the form server answers before a site goes live", () => {
  it("finds the forms of a build", () => {
    expect(formActions([file("en/contact.html", PAGE),
      file("ar/contact.html", PAGE), file("a.html", "<p>x</p>")]))
      .toEqual(["/api/forms/contact"]);
  });
  it("is ready when live, limited, mailed, stored and scheduled",
    async () => {
      writes.length = 0;
      expect(await faults(env())).toEqual([]);
      expect(writes).toEqual([]);
    });
  it.each([
    ["not live", { STAGE: "preview" as const }, "settings"],
    ["no limiter", { LIMIT: undefined }, "settings"],
    ["no key store", { HOLD_KEYS: undefined }, "settings"],
    ["no inbox", { SITE_FORM_INBOX: undefined }, "settings"],
    ["no schedule run", { COUNTS: COUNTS(undefined) }, "schedule"],
    ["a stale schedule", { COUNTS: COUNTS(NOW - 3 * 3_600_000) },
      "schedule"],
    ["no storage", { COUNTS: { prepare: () => {
      throw new Error("no table"); } } }, "storage"],
  ])("is not ready: %s", async (_n, over, word) => {
    expect((await faults(env(over as Partial<Env>))).join())
      .toContain(word);
  });
  it("tells a caller without the secret no reason", async () => {
    expect(await faults(env({ COUNTS: COUNTS(undefined) }), ""))
      .toEqual(["https://demo.example/api/forms/contact is not ready"]);
  });
  it("is not fooled by a host that answers everything", async () => {
    const http: Http = async () => ({ status: 200, headers: {},
      body: new TextEncoder().encode("<h1>home</h1>") });
    expect(await formServerFaults(http, "https://demo.example",
      ["/api/forms/contact"])).toHaveLength(1);
  });
  it("the scheduled run leaves its mark", async () => {
    writes.length = 0;
    await worker.scheduled(null, env());
    expect(writes.join()).toContain("beat");
  });
});
