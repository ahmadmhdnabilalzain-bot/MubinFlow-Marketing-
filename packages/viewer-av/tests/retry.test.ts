// Retry with back-off and the price record, on the scripted seam.
// No call is made to Google; no key or relay address is written here.
import { describe, expect, it } from "vitest";
import {
  priceRecord, retryable, rowFor, stale, structured, tryHard, waitMs,
  type Schema,
} from "../src";
import type { Seams } from "../src";
import { raw, scripted } from "./kit";

const P = { attempts: 4, baseMs: 100, capMs: 1000 };
const none = () => 0;
const REQ = { method: "POST" as const, url: "https://x.test/a",
  headers: {} };
const S: Schema = { type: "object", required: ["ok"],
  properties: { ok: { type: "boolean" } } };
const answer = (text: string, usage?: object) => raw(200, JSON.stringify(
  { steps: [{ content: [{ text }] }], ...(usage ? { usage } : {}) }));
const waits: number[] = [];
const sleep = async (ms: number) => { waits.push(ms); };
const seams = (http: Seams["http"], over: Partial<Seams> = {}): Seams =>
  ({ http, key: async () => "k", sleep, today: "2026-12-10",
    retry: P, random: none, ...over });
const O = { model: "gemini-4-neon", parts: [], prompt: "p", schema: S,
  system: "s", thinking: "low", maxOut: 100 };

describe("when to retry and how long to wait", () => {
  it("retries 429 and 5xx, nothing else", () => {
    for (const s of [429, 500, 502, 503, 504]) {
      expect(retryable(s)).toBe(true);
    }
    for (const s of [200, 400, 401, 403, 404]) {
      expect(retryable(s)).toBe(false);
    }
  });
  it("doubles, caps, adds jitter and honours Retry-After", () => {
    expect([1, 2, 3, 4, 5].map((n) => waitMs(n, P, undefined, none)))
      .toEqual([100, 200, 400, 800, 1000]);
    expect(waitMs(1, P, undefined, () => 1)).toBe(125);
    expect(waitMs(1, P, "2", none)).toBe(1000);
    expect(waitMs(1, P, "later", none)).toBe(100);
  });
});

describe("tryHard", () => {
  it("retries a 429 then a 503, then returns the answer", async () => {
    waits.length = 0;
    const h = scripted(raw(429), raw(503), raw(200, "{}"));
    const t = await tryHard(h, REQ, P, sleep, none);
    expect(t.reply.status).toBe(200);
    expect(t.attempts).toBe(3);
    expect(waits).toEqual([100, 200]);
    expect(t.waitedMs).toBe(300);
  });
  it("gives the last reply when the tries run out", async () => {
    const h = scripted(raw(429));
    const t = await tryHard(h, REQ, P, async () => undefined, none);
    expect(t.reply.status).toBe(429);
    expect(h.seen).toHaveLength(4);
  });
  it("does not retry a 400", async () => {
    const h = scripted(raw(400), raw(200));
    expect((await tryHard(h, REQ, P, sleep, none)).attempts).toBe(1);
    expect(h.seen).toHaveLength(1);
  });
  it("retries a network error and throws on the last", async () => {
    let n = 0;
    const flaky = async () => { n++; if (n < 2) throw new Error("reset");
      return raw(200); };
    expect((await tryHard(flaky, REQ, P, sleep, none)).attempts).toBe(2);
    const dead = async () => { throw new Error("down"); };
    await expect(tryHard(dead, REQ, P, sleep, none)).rejects
      .toThrow("down");
  });
});

describe("structured", () => {
  it("retries, reads the data and records the price", async () => {
    waits.length = 0;
    const u = { total_input_tokens: 1000, total_output_tokens: 100,
      total_thought_tokens: 100 };
    const h = scripted(raw(429), answer('{"ok":true}', u));
    const r = await structured(O, seams(h));
    expect(r).toMatchObject({ ok: true, value: { ok: true } });
    if (!r.ok) throw new Error("no");
    expect(r.price).toEqual({ model: "gemini-4-neon", attempts: 2,
      waitedMs: 100, inTok: 1000, outTok: 200, costMicros: 6000,
      basis: "usage", priceReadOn: "2026-12-10" });
    const b = JSON.parse(h.seen[1]!.body as string);
    expect(b.system_instruction).toBe("s");
    expect(b.response_format.schema).toEqual(S);
    expect(h.seen[1]!.headers["x-goog-api-key"]).toBe("k");
  });
  it("says so when the retries end in a refusal", async () => {
    const r = await structured(O, seams(scripted(raw(503, "busy"))));
    expect(r).toEqual({ ok: false,
      why: "the provider refused (503) after 4 tries: busy" });
  });
  it("keeps the price of an answer that does not fit", async () => {
    const u = { total_input_tokens: 10, total_output_tokens: 1 };
    const r = await structured(O, seams(scripted(
      answer('{"ok":"yes"}', u))));
    expect(r.ok).toBe(false);
    if (r.ok) throw new Error("no");
    expect(r.why).toContain("$.ok is string");
    expect(r.price?.basis).toBe("usage");
  });
  it("records no charge when no usage is reported", async () => {
    const r = await structured(O, seams(scripted(answer("{}"))));
    expect(r.ok).toBe(false);
    expect(r.ok ? 0 : r.price).toMatchObject({ basis: "none",
      costMicros: 0 });
  });
  it("goes through a relay with no key read", async () => {
    let read = 0;
    const h = scripted(answer('{"ok":true}'));
    await structured(O, seams(h, { relay: "https://relay.example.test",
      key: async () => { read++; return "k"; } }));
    expect(read).toBe(0);
    expect(h.seen[0]!.url).toBe("https://relay.example.test/"
      + "generativelanguage.googleapis.com/v1beta/interactions");
    expect(h.seen[0]!.headers).not.toHaveProperty("x-goog-api-key");
  });
  it("refuses with no key, an unknown or stale price", async () => {
    const h = scripted(answer("{}"));
    expect(await structured(O, seams(h, { key: async () => null })))
      .toEqual({ ok: false, why: "no key for the provider" });
    expect(await structured({ ...O, model: "nope" }, seams(h)))
      .toEqual({ ok: false, why: "no price for this model" });
    expect(await structured(O, seams(h, { today: "2027-03-01" })))
      .toEqual({ ok: false, why: "the price is stale" });
    expect(h.seen).toHaveLength(0);
  });
  it("refuses a schema nested too deeply before any call", async () => {
    let s: Schema = { type: "string" };
    for (let i = 0; i < 7; i++) s = { type: "object",
      properties: { a: s } };
    const h = scripted(answer("{}"));
    const r = await structured({ ...O, schema: s }, seams(h));
    expect(r.ok).toBe(false);
    expect(h.seen).toHaveLength(0);
  });
});

describe("the price rows", () => {
  it("has neon, and the base rows for the others", () => {
    expect(rowFor("gemini-4-neon")).toMatchObject({ inUsdPerM: 3,
      outUsdPerM: 15 });
    expect(rowFor("gemini-4-hydrogen")?.inUsdPerM).toBe(1.5);
    expect(rowFor("nope")).toBeNull();
  });
  it("works the cost up from tokens and ages a row", () => {
    const row = rowFor("gemini-4-hydrogen")!;
    expect(priceRecord("m", row, { inTok: 1_000_000, outTok: 0 }, 1, 0)
      .costMicros).toBe(1_500_000);
    expect(stale(row, "2027-02-01")).toBe(true);
    expect(stale(row, "2026-12-20")).toBe(false);
  });
});
