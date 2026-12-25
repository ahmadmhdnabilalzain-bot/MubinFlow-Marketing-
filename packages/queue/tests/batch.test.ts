// The batch path (LEDGER 4ma): a step with no live answer and a single
// request goes to the batch endpoint, at half the price of a live call.
import { describe, expect, it } from "vitest";
import { marketingMemorySecrets } from "@payroll/marketing/marketing";
import { marketingMintCapabilities } from
  "../../marketing/src/marketing/ports/capability";
import type { SessionRequest } from "@payroll/marketing-runner";
import {
  BATCH_URL, meteredSession, priceTable, type BatchHttp,
} from "../src";

async function conf() {
  const secrets = marketingMemorySecrets();
  const m = marketingMintCapabilities({}, ["model-key"]);
  if (!m.ok) throw new Error("mint");
  const s = await secrets.seal("operator", { purpose: "model-key",
    value: "sk-test-NOT-A-REAL-KEY" });
  const kept = new Map<string, string>();
  const keep = { get: async (k: string) => kept.get(k),
    put: async (k: string, id: string) => { kept.set(k, id); },
    drop: async (k: string) => { kept.delete(k); },
    owns: async (id: string) => [...kept.values()].includes(id) };
  return { keep, secrets, cap: m.capabilities.adapter, holder: "operator",
    key: { name: "model-key", ...(s.ok ? { ref: s.ref } : {}) },
    prices: priceTable(), today: () => "2026-12-08" };
}
const req = (over: Partial<SessionRequest> = {}): SessionRequest => ({
  system: "sys", first: "cluster these", model: "claude-fable-5-2",
  tools: [], native: [], batch: true, runKey: "t1",
  limits: { maxTurns: 5, maxSeconds: 60, maxCostMicros: 9e9 },
  signal: new AbortController().signal,
  dispatch: async () => ({ text: "", images: [] }), emit: () => {},
  ...over });
const u = { input_tokens: 1000, output_tokens: 200 };
const msg = { stop_reason: "end_turn", usage: u,
  content: [{ type: "text", text: "clusters" }] };
const line = JSON.stringify({ custom_id: "step",
  result: { type: "succeeded", message: msg } });

function seam(looksBeforeEnd = 1) {
  const seen: { method: string; url: string }[] = [];
  let looks = 0;
  const http: BatchHttp = async (q) => {
    seen.push({ method: q.method, url: q.url });
    if (q.method === "POST") return { status: 200,
      body: JSON.stringify({ id: "msgbatch_01" }) };
    if (q.url.endsWith("/results")) return { status: 200, body: line };
    looks += 1;
    return { status: 200, body: JSON.stringify({ processing_status:
      looks > looksBeforeEnd ? "ended" : "in_progress" }) };
  };
  return { http, seen };
}

describe("the batch path", () => {
  it("sends a not-live single request to the batch endpoint at half "
    + "the price", async () => {
    const live = seam();
    const c = await conf();
    const batched = await meteredSession({ ...c, batch: { http: live.http,
      everyMs: 0, keep: c.keep }, sleep: async () => {} }).run(req());
    expect(batched).toMatchObject({ reason: "finished", batch: true });
    expect(live.seen[0]).toEqual({ method: "POST", url: BATCH_URL });
    expect(live.seen.at(-1)!.url).toBe(`${BATCH_URL}/msgbatch_01/results`);
    // the same tokens, live, cost twice as much
    const liveEnd = await meteredSession({ ...c, http: async () => ({
      status: 200, headers: {}, body: JSON.stringify(msg) }) })
      .run(req({ batch: undefined } as never));
    expect(liveEnd.batch).toBeUndefined();
    expect(batched.costMicros * 2).toBeGreaterThanOrEqual(
      liveEnd.costMicros - 1);
    expect(batched.costMicros * 2).toBeLessThanOrEqual(
      liveEnd.costMicros + 1);
    expect(batched.costMicros).toBeGreaterThan(0);
  });
  it("a request with tools is never batched: it needs live answers",
    async () => {
      const calls: string[] = [];
      const c = await conf();
      const end = await meteredSession({ ...c, http: async (q) => {
        calls.push(q.url);
        return { status: 200, headers: {}, body: JSON.stringify(msg) };
      }, batch: { http: seam().http,
        keep: c.keep } }).run(req({ tools: [{ name: "look",
        description: "d", inputSchema: { properties: {} } }] }));
      expect(end.batch).toBeUndefined();
      expect(calls).toEqual(["https://api.anthropic.com/v1/messages"]);
    });
  it("gives a sign of life at every look while it waits", async () => {
    const c = await conf();
    const said: string[] = [];
    await meteredSession({ ...c, sleep: async () => {},
      batch: { http: seam(3).http, everyMs: 0, keep: c.keep } })
      .run(req({ emit: (e: { kind: string }) => said.push(e.kind) } as never));
    expect(said.filter((k) => k === "waiting")).toHaveLength(3);
  });
  it("a batch that never ends is an error, not a hang", async () => {
    const c = await conf();
    const end = await meteredSession({ ...c, sleep: async () => {},
      batch: { http: seam(99).http, looks: 3, everyMs: 0,
        keep: c.keep } }).run(req());
    expect(end).toMatchObject({ reason: "error", batch: true });
    expect(end.error).toContain("did not end");
  });
});
