// The real website job, the judge failing at the build's check, forty
// days of hourly ticks: at least one line for that step, at most three,
// none twice; a healthy order and one waiting for the client say nothing.
import { describe, expect, it } from "vitest";
import { queuedMessages } from "../src/client-messages";
import { delayFollow } from "../src/delay-lines";
import { JOBS } from "../src/jobs-table";
import { memoryRecords } from "../src/records";
import { SERVICE_DEFAULTS } from "../src/settings";
import type { JobPorts, OrderState, WebsiteOrderPorts }
  from "../src/types";
import { orderJobs } from "../src/website-order";
import { sending } from "./sender-kit";

async function forty(state: OrderState, judge: boolean) {
  const bad = { ok: false as const, code: "failed" as const,
    message: "boom" };
  let now: OrderState = state;
  const ports: WebsiteOrderPorts = { orders: async () => ["o1"],
    state: async () => now, maySpend: async () => ({ ok: true }),
    run: async () => {
      // the judge inside the build's check throws, or all goes through
      if (judge) return bad;
      now = { step: "approve" } as never;
      return { ok: true };
    } };
  const records = sending(memoryRecords());
  const yes = async () => ({ ok: true });
  const jobPorts = { websiteOrders: ports,
    tellOperations: async () => undefined } as unknown as JobPorts;
  const e = { records, settings: SERVICE_DEFAULTS, owner: "t",
    ports: jobPorts,
    host: { run: {}, ports: { notify: { put: yes }, store: {
      get: async () => ({ ok: false }),
      list: async () => ({ ok: true, records: [] }),
      acquireRunLease: yes, renewRunLease: yes, releaseRunLease: yes },
    } } } as never;
  const row = JOBS.find((j) => j.id === "website-order")!;
  const start = Date.parse("2026-12-07T04:00:00Z");
  for (let h = 0; h <= 40 * 24; h += 1) {
    const at = new Date(start + h * 3_600_000).toISOString();
    await orderJobs(e, row, "demo", at, "Asia/Dubai");
    await delayFollow(e, "demo", at);
  }
  return (await queuedMessages(records, "demo"))
    .filter((m) => m.kind === "delay").map((m) => m.en);
}

describe("the delay lines of a website order over forty days", () => {
  it("a judge failing at build-match: one to three, all different",
    async () => {
      const lines = await forty(
        { step: "build-match", round: 1 } as never, true);
      expect(lines.length).toBeGreaterThanOrEqual(1);
      expect(lines.length).toBeLessThanOrEqual(3);
      expect(new Set(lines).size).toBe(lines.length);
    }, 100_000);

  it("a healthy order, and a wait for the pick, say nothing", async () => {
    expect(await forty({ step: "website-design" } as never, false))
      .toEqual([]);
    expect(await forty({ step: "concept-pick" } as never, false))
      .toEqual([]);
  }, 100_000);
});
