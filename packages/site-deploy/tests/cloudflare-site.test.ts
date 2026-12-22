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
