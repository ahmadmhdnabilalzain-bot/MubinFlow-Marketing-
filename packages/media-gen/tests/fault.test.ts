// The fault set against stand-ins: scripted HTTP, an injected clock,
// random and sleep. No call is made and nothing is bought.
import { describe, expect, it } from "vitest";
import { Breakers } from "../src/fault-breaker";
import { classify, retryAfterMs } from "../src/fault-classify";
import { guardedRead } from "../src/fault-guard";
import {
  backoffMs, callOnce, callRead, type RetryOptions,
} from "../src/fault-retry";
import { faultSchema } from "../src/fault-types";
import type { Http, HttpRequest, HttpResponse } from "../src/types";

const enc = (s: string) => new TextEncoder().encode(s);
const res = (status: number, body = "", headers = {}): HttpResponse =>
  ({ status, headers, body: enc(body) });
const req: HttpRequest = { method: "GET", url: "https://x.test/a",
  headers: {} };
const seq = (...xs: (HttpResponse | Error)[]) => {
  let i = 0;
  const http: Http = async () => {
    const x = xs[Math.min(i++, xs.length - 1)] as HttpResponse | Error;
    if (x instanceof Error) throw x;
    return x;
  };
  return { http, calls: () => i };
};
const opts = (sleeps: number[] = []): RetryOptions => ({ attempts: 4,
  baseMs: 100, capMs: 1000, random: () => 0.5, now: () => 0,
  sleep: async (ms) => { sleeps.push(ms); } });
const c = (status: number, body = "", h = {}) =>
  classify({ status, body, headers: h }, "read", 0);

describe("classifying", () => {
  it("maps each cookbook rule to a kind and an action", () => {
    expect(c(402)).toMatchObject({ kind: "quota", action: "stop_batch" });
    expect(c(403, "Not enough balance")).toMatchObject({ kind: "quota" });
    expect(c(403, "forbidden")).toMatchObject({ kind: "refused" });
    expect(c(401)).toMatchObject({ kind: "refused" });
    expect(c(409)).toMatchObject({ action: "check_job" });
    expect(c(423)).toMatchObject({ kind: "server",
      action: "switch_model" });
    expect(c(503, "model paused")).toMatchObject({
      action: "switch_model" });
    expect(c(400)).toMatchObject({ kind: "bad_input" });
    expect(c(422, "nsfw")).toMatchObject({ kind: "content",
      action: "change_prompt" });
    expect(c(500)).toMatchObject({ kind: "server" });
    expect(c(504)).toMatchObject({ kind: "timeout" });
  });
  it("reads Retry-After and treats an HTML page as a wait", () => {
    expect(c(429, "", { "Retry-After": "7" }).waitMs).toBe(7000);
    expect(retryAfterMs("Thu, 01 Jan 1970 00:00:10 GMT", 0)).toBe(10000);
    expect(retryAfterMs("junk", 0)).toBeUndefined();
    const h = c(403, "<!DOCTYPE html><title>Just a moment</title>");
    expect(h).toMatchObject({ kind: "rate", waitMs: 30000 });
  });
  it("calls a paid timeout unknown, and checks the job", () => {
    const f = classify({ error: new Error("x") }, "paid");
    expect(f).toMatchObject({ kind: "timeout", outcomeUnknown: true,
      action: "check_job" });
    expect(faultSchema.parse(f)).toEqual(f);
    expect(classify({ error: 1 }, "read").outcomeUnknown).toBe(false);
  });
});

describe("retrying", () => {
  it("jitters inside the cap and honours a floor", () => {
    const o = opts();
    expect(backoffMs(0, o)).toBe(50);
    expect(backoffMs(9, o)).toBe(500);
    expect(backoffMs(0, o, 7000)).toBe(7000);
  });
  it("retries a read through a 503 then succeeds", async () => {
    const s = seq(res(500), res(429, "", { "retry-after": "2" }),
      res(200, "ok"));
    const sleeps: number[] = [];
    const out = await callRead(s.http, req, opts(sleeps));
    expect(out).toMatchObject({ ok: true, tries: 3 });
    expect(sleeps).toEqual([50, 2000]);
  });
  it("does not retry a read that cannot get better", async () => {
    const s = seq(res(400));
    const out = await callRead(s.http, req, opts());
    expect(out).toMatchObject({ ok: false, tries: 4 });
    expect(s.calls()).toBe(1);
  });
  it("gives up after the attempts", async () => {
    const s = seq(new Error("down"));
    const out = await callRead(s.http, req, opts());
    expect(out.ok).toBe(false);
    expect(s.calls()).toBe(4);
  });
  it("never repeats a paid create", async () => {
    for (const first of [res(503), res(429), new Error("net")]) {
      const s = seq(first, res(200));
      const out = await callOnce(s.http,
        { ...req, method: "POST", body: "{}" });
      expect(out.ok).toBe(false);
      expect(s.calls()).toBe(1);
    }
    const ok = await callOnce(seq(res(200)).http, req);
    expect(ok).toMatchObject({ ok: true, tries: 1 });
  });
});

describe("the breaker", () => {
  it("opens, cools down, probes once, and closes", async () => {
    let t = 0;
    const b = new Breakers({ threshold: 2, coolDownMs: 1000,
      now: () => t });
    const bad = seq(res(500));
    const o = { ...opts(), attempts: 1 };
    await guardedRead(b, "higgsfield", bad.http, req, o);
    expect(b.state("higgsfield")).toBe("closed");
    await guardedRead(b, "higgsfield", bad.http, req, o);
    expect(b.state("higgsfield")).toBe("open");
    const held = await guardedRead(b, "higgsfield", bad.http, req, o);
    expect(held).toMatchObject({ ok: false, tries: 0 });
    expect(b.allow("google")).toBe(true);
    t = 1000;
    expect(b.state("higgsfield")).toBe("half-open");
    const good = seq(res(200));
    const probe = guardedRead(b, "higgsfield", good.http, req, o);
    expect(b.allow("higgsfield")).toBe(false);
    await probe;
    expect(b.state("higgsfield")).toBe("closed");
  });
  it("a failed probe re-opens it; a client fault does not count",
    async () => {
      let t = 0;
      const b = new Breakers({ threshold: 1, coolDownMs: 10,
        now: () => t });
      const o = { ...opts(), attempts: 1 };
      await guardedRead(b, "elevenlabs", seq(res(400)).http, req, o);
      expect(b.state("elevenlabs")).toBe("closed");
      await guardedRead(b, "elevenlabs", seq(res(500)).http, req, o);
      t = 10;
      await guardedRead(b, "elevenlabs", seq(res(500)).http, req, o);
      expect(b.state("elevenlabs")).toBe("open");
    });
});
