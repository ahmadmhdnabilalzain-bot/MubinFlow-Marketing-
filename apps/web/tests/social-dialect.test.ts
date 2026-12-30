// LEDGER 5bf, 4rh: a content order whose client asked for a dialect
// cannot be paid on the app, and the page is told which hold it is.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import en from "../src/messages/en.json";
import { CLIENT, jobWorld } from "./job-world";

vi.mock("next-intl/server", () => ({ getLocale: async () => "en" }));

let w: Awaited<ReturnType<typeof jobWorld>>;
beforeAll(async () => { w = await jobWorld(); }, 120_000);
afterAll(async () => { await w?.kit.close(); });

describe("a content order that asks for a dialect", () => {
  it("is held before payment, with its own reason", async () => {
    const start = new Date(Date.now() + 90 * 86_400_000).toISOString()
      .slice(0, 10);
    const c = await w.w.flow.choose(CLIENT, "lean", { start, days: 30 },
      "organic-social");
    if (!c.ok) throw new Error(c.message);
    const at = "2026-12-21T08:00:00Z";
    const made = await w.kit.ports.store.transaction(CLIENT, async (tx) =>
      tx.create(CLIENT, "intake-chat", { client: CLIENT, order: c.order.id,
        service: "organic-social", status: "open", scenario: null,
        turns: [], benchmarks: [], brief: {}, briefVersion: 0, uploads: [],
        study: null, ready: false, startedAt: at, floor: { language: {
          value: "Arabic, in Emirati dialect", at },
          // a logo on file, so only the dialect is held (4lu)
          logoFiles: { value: "We have our logo", at } } }));
    expect(made.ok).toBe(true);
    const r = await w.w.flow.payState(CLIENT, c.order.id);
    expect(r).toMatchObject({ ok: false, code: "dialect-held" });
    expect(en.payFirst["dialect-held"]).toMatch(/formal Arabic/i);
  }, 120_000);
});
