import { describe, expect, it } from "vitest";
import { runJobs } from "../src/jobs";
import { queuedMessages } from "../src/client-messages";
import type { JobPorts } from "../src/types";
import { piece, rig } from "./schedule-kit";

const SIGNED = { how: "client-signed-in" as const,
  at: "2026-12-20T09:00:00Z", fingerprint: "f1" };
const ok = async () => ({ ok: true as const });
const NONE = { platforms: async () => [], readDay: ok, posts: async () => [],
  readPost: ok, startTrendWatch: ok, refreshRivals: ok } as JobPorts;

/** The rig's env with the run lease the clock takes for each job. */
const leased = (e: unknown, ports: JobPorts) => {
  const x = e as { host: { ports: { store: object } } };
  x.host.ports.store = { ...x.host.ports.store,
    acquireRunLease: async () => ({ ok: true }),
    renewRunLease: async () => ({ ok: true }),
    releaseRunLease: async () => ({ ok: true }) };
  return { ...x, ports };
};

describe("the clock runs the scheduling order", () => {
  it("runJobs takes the order forward when the door is there", async () => {
    const r = rig({ pieces: [piece({ approval: SIGNED })] });
    const e = leased(r.e, { ...NONE, scheduleOrders: r.ports });
    const ran = await runJobs(e as never, "demo-bakery",
      "2026-12-21T06:00:00Z");
    expect(ran.some((x) => x.job === "schedule-order:o1")).toBe(true);
    expect(r.queue).toHaveLength(1);
    expect((await queuedMessages(r.records)).length).toBeGreaterThan(0);
  });
  it("planted: with no door nothing is scheduled", async () => {
    const r = rig({ pieces: [piece({ approval: SIGNED })] });
    const e = leased(r.e, NONE);
    const ran = await runJobs(e as never, "demo-bakery",
      "2026-12-21T06:00:00Z");
    expect(ran.some((x) => x.job.startsWith("schedule-order"))).toBe(false);
    expect(r.queue).toHaveLength(0);
  });
});
