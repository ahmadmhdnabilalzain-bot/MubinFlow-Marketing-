// Two processes run the same clients' jobs: an order job has one holder
// at a time, the other passes by.
import { describe, expect, it } from "vitest";
import { memoryRecords } from "../src";
import { runJobs, type JobEnv } from "../src/jobs";

describe("an order job held elsewhere", () => {
  it("is run by one of two, and by the next after", async () => {
    const records = memoryRecords();
    const held = new Map<string, string>();
    const k = (c: string, p: string) => `${c}/${p}`;
    const store = {
      list: async () => ({ ok: true, records: [] }),
      acquireRunLease: async (_r: unknown, c: string, o: { owner: string;
        purpose: string }) => {
        const has = held.get(k(c, o.purpose));
        if (has && has !== o.owner) return { ok: false };
        held.set(k(c, o.purpose), o.owner);
        return { ok: true };
      },
      renewRunLease: async () => ({ ok: true }),
      releaseRunLease: async (_r: unknown, c: string, o: { owner: string;
        purpose: string }) => {
        if (held.get(k(c, o.purpose)) === o.owner) {
          held.delete(k(c, o.purpose));
        }
        return { ok: true };
      } };
    let started = 0, release = () => {};
    const gate = new Promise<void>((f) => { release = f; });
    const insightsSync = { orders: async () => { started++; await gate;
      return []; } };
    const env = (owner: string) => ({ records, owner,
      ports: { insightsSync, platforms: async () => [],
        posts: async () => [] },
      settings: { retryMinutes: [1, 1, 1], leaseSeconds: 60 },
      host: { ports: { store } } }) as unknown as JobEnv;
    const at = "2026-12-28T06:00:00.000Z";
    const first = runJobs(env("worker"), "cafe", at);
    await new Promise((f) => setTimeout(f, 50));
    const second = runJobs(env("runner"), "cafe", at);
    await new Promise((f) => setTimeout(f, 50));
    expect(started).toBe(1);
    release();
    await Promise.all([first, second]);
    await runJobs(env("runner"), "cafe", at);
    expect(started).toBe(2);
    expect(held.size).toBe(0);
  });
});
