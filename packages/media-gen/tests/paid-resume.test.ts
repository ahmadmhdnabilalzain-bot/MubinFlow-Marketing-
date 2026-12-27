// A paid call whose answer is lost keeps the provider's job address, and
// that job is looked up again with no new submit. No call is made.
import { beforeAll, describe, expect, it } from "vitest";
import { injectGate, openGate } from "../../../tools/lib/pre-make.mjs";
import { planFalOp, resumeFalJob, runFalOp } from "../src";
import { CLIENT, falQueue, json, scripted } from "./kit";

const ctx = (http: unknown) => ({ client: CLIENT, planId: "plan-1",
work: "piece",
  key: "id:secret", http, timeoutMs: 10_000, filmDelivery: "inline",
  sleep: async () => {}, ceilings: {}, references: [] }) as any;
const op = () => planFalOp("nano_banana_3", "generate", { prompt: "a loaf" },
  { check: { notes: [], sections: [] } }) as any;
const ENDPOINT = "google/nano-banana-3";

const lostStatus = () => {
  const q = falQueue("image");
  return scripted((r) => (r.url.endsWith("/status")
    ? json(500, { detail: "down" }) : undefined),
  (r) => (r.method === "POST" ? q.http(r) as any : undefined));
};

// these tests are about the queue, not the pre-make gate
beforeAll(() => injectGate(openGate()));

describe("a paid call with no answer", () => {
  it("keeps the job it was accepted as", async () => {
    const out: any = await runFalOp(ctx(lostStatus().http), op());
    expect(out.chargeUnknown).toBe(true);
    expect(out.job.id).toBe("r-1");
    expect(out.job.status).toMatch(/r-1\/status$/);
  });

  it("is looked up by that job, with nothing submitted", async () => {
    const first: any = await runFalOp(ctx(lostStatus().http), op());
    const q = falQueue("image");
    const out: any = await resumeFalJob(ctx(q.http),
      { endpoint: ENDPOINT, job: first.job });
    expect(out.ok).toBe(true);
    expect(out.files).toHaveLength(1);
    expect(q.seen.filter((r) => r.method === "POST")).toHaveLength(0);
  });

  it("has no job when the submit itself got no answer", async () => {
    const out: any = await runFalOp(ctx(async () => {
      throw new Error("socket hang up");
    }), op());
    expect(out.chargeUnknown).toBe(true);
    expect(out.job).toBeUndefined();
  });

  it("never sends the key to an address off the provider", async () => {
    const q = falQueue("image");
    const bad = { id: "r-1", status: "https://evil.example/s",
      result: "https://evil.example/r", cancel: "https://evil.example/c" };
    const out: any = await resumeFalJob(ctx(q.http),
      { endpoint: ENDPOINT, job: bad });
    expect(out.ok).toBe(false);
    expect(out.chargeUnknown).toBe(true);
    expect(q.seen).toHaveLength(0);
  });
});
