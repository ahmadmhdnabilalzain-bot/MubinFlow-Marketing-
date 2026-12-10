// The webhook receiver, with stand-ins only: a made-up secret, a
// fixed clock, no network.
import { describe, expect, it } from "vitest";
import { parseHook } from "../src/hook-parse";
import {
  memoryHookStore, receiveHook, settleOnce, type HookConfig,
} from "../src/hook-receive";
import { signHook, verifyHook } from "../src/hook-verify";

const SECRET = "whsec_"
  + Buffer.from("test-secret-not-real").toString("base64");
const NOW = 1_800_000_000;
const body = JSON.stringify({ request_id: "r1", status: "completed",
  video: { url: "https://cdn.example.test/r1.mp4" } });
const heads = (id = "m1", ts = NOW, b = body, secret = SECRET) => ({
  "webhook-id": id, "webhook-timestamp": String(ts),
  "webhook-signature": signHook(secret, id, ts, b),
});

function rig(over: Partial<HookConfig> = {}) {
  const got: string[] = [];
  const cfg: HookConfig = { secret: SECRET, store: memoryHookStore(),
    settle: async (f) => { got.push(f.requestId); },
    now: () => NOW * 1000, ...over };
  return { cfg, got };
}

describe("verifyHook", () => {
  it("accepts a good signature", () => {
    expect(verifyHook(SECRET, heads(), body, NOW)).toEqual(
      { ok: true, id: "m1" });
  });
  it("refuses a changed body, a stale stamp, missing headers", () => {
    expect(verifyHook(SECRET, heads(), body + " ", NOW))
      .toMatchObject({ ok: false, reason: "signature" });
    expect(verifyHook(SECRET, heads("m1", NOW - 301), body, NOW))
      .toMatchObject({ ok: false, reason: "stale" });
    expect(verifyHook(SECRET, {}, body, NOW))
      .toMatchObject({ ok: false, reason: "missing" });
  });
  it("accepts any listed signature and any header case", () => {
    const h = heads();
    const sigs = `v1,AAAA ${h["webhook-signature"]}`;
    expect(verifyHook(SECRET, { "Webhook-Id": "m1",
      "Webhook-Timestamp": String(NOW), "Webhook-Signature": sigs },
    body, NOW).ok).toBe(true);
  });
  it("refuses a wrong secret and an empty one", () => {
    const other = "whsec_" + Buffer.from("another").toString("base64");
    expect(verifyHook(other, heads(), body, NOW).ok).toBe(false);
    expect(verifyHook("", heads(), body, NOW))
      .toMatchObject({ reason: "secret" });
  });
});

describe("parseHook", () => {
  it("reads done and failed, refuses the rest", () => {
    expect(parseHook(body)).toMatchObject({ outcome: "done",
      fileUrl: "https://cdn.example.test/r1.mp4" });
    expect(parseHook(JSON.stringify({ request_id: "r2",
      status: "nsfw" }))).toMatchObject({ outcome: "failed" });
    expect(parseHook("{")).toBeNull();
    expect(parseHook(JSON.stringify({ request_id: "r",
      status: "completed", video: { url: "http://x.test/a" } })))
      .toBeNull();
  });
});

describe("receiveHook", () => {
  it("settles once and answers repeats with 200", async () => {
    const { cfg, got } = rig();
    expect((await receiveHook(cfg, heads(), body)).status).toBe(200);
    const again = await receiveHook(cfg, heads(), body);
    expect(again).toEqual({ status: 200, body: "repeat" });
    expect(got).toEqual(["r1"]);
  });
  it("answers 401 for a bad signature and 400 for a bad body", async () => {
    const { cfg, got } = rig();
    const bad = { ...heads(), "webhook-signature": "v1,AAAA" };
    expect((await receiveHook(cfg, bad, body)).status).toBe(401);
    const junk = "{}";
    expect((await receiveHook(cfg, heads("m2", NOW, junk), junk)).status)
      .toBe(400);
    expect(got).toEqual([]);
  });
  it("ignores a job that is not ours", async () => {
    const { cfg, got } = rig({ known: () => false });
    const r = await receiveHook(cfg, heads(), body);
    expect(r.status).toBe(200);
    expect(got).toEqual([]);
  });
  it("answers 500 when the hand-off fails and lets a retry in", async () => {
    let fail = true; const got: string[] = [];
    const { cfg } = rig({ settle: async (f) => {
      if (fail) throw new Error("down"); got.push(f.requestId); } });
    expect((await receiveHook(cfg, heads(), body)).status).toBe(500);
    fail = false;
    expect((await receiveHook(cfg, heads(), body)).status).toBe(200);
    expect(got).toEqual(["r1"]);
  });
});

describe("settleOnce", () => {
  it("lets the callback and the poll settle a job once", async () => {
    const got: string[] = [];
    const s = settleOnce(async (f) => { got.push(f.requestId); });
    const f = parseHook(body)!;
    await s(f); await s(f);
    expect(got).toEqual(["r1"]);
  });
});
