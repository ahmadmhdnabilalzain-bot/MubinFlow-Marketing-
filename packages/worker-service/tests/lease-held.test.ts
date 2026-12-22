import { describe, expect, it } from "vitest";
import { runSlot } from "../src/jobs";
import { JOBS } from "../src/jobs-table";
import { idle } from "../src/idle";
import { memoryRecords } from "../src/records";
import { SERVICE_DEFAULTS } from "../src/settings";

// a job's lease lasts a minute and a made step can take far longer: an
// unrenewed lease lets a second runner start the same paid step
describe("a job's lease", () => {
  it("is renewed for as long as the job works", async () => {
    let renewed = 0;
    const e = { records: memoryRecords(), owner: "t",
      settings: { ...SERVICE_DEFAULTS, leaseSeconds: 1 },
      host: { run: {}, ports: { store: {
        acquireRunLease: async () => ({ ok: true }),
        renewRunLease: async () => { renewed++; return { ok: true }; },
        releaseRunLease: async () => ({ ok: true }) } } } } as never;
    const row = JOBS.find((j) => j.id === "website-order")!;
    await runSlot(e, row, "c", "s", "n", "2026-12-07T04:00:00.000Z",
      "Asia/Dubai", async () => {
        await new Promise((r) => setTimeout(r, 1_100));
        return { ok: true };
      });
    expect(renewed).toBeGreaterThanOrEqual(2);
    const after = renewed;
    await new Promise((r) => setTimeout(r, 500));
    expect(renewed).toBe(after);
  });
});

describe("the service's idle wait", () => {
  it("leaves no listener on the signal behind", async () => {
    let held = 0;
    const stop = new AbortController();
    const s = stop.signal;
    const add = s.addEventListener.bind(s);
    const drop = s.removeEventListener.bind(s);
    s.addEventListener = ((...a: Parameters<typeof add>) => {
      held++; add(...a); }) as typeof add;
    s.removeEventListener = ((...a: Parameters<typeof drop>) => {
      held--; drop(...a); }) as typeof drop;
    for (let i = 0; i < 5; i++) await idle(1, s);
    expect(held).toBe(0);
  });
});
