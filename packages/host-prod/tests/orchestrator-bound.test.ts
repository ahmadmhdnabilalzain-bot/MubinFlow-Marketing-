// The host's orchestrator is built with the month's bound, not the
// walk's small default: read from what the host gives the services.
import { describe, expect, it, vi } from "vitest";
import { MONTH_MAX_RUNS } from "@payroll/marketing-worker-service";
import { hostServices } from "../src";
import { freshDb, host } from "./kit";

const given = vi.hoisted(() => [] as { maxRuns?: number }[]);
vi.mock("@payroll/marketing/marketing", async (real) => {
  const m = await real<typeof import("@payroll/marketing/marketing")>();
  return { ...m, marketingServices: (...a: Parameters<
    typeof m.marketingServices>) => {
    given.push(a[1].orchestrator as { maxRuns?: number });
    return m.marketingServices(...a);
  } };
});

describe("the host's vendor gate (W-CAPACITY round 2)", () => {
  it("the orchestrator's bound is the month's, not 100", async () => {
    const h = await host(await freshDb());
    given.length = 0;
    hostServices(h);
    expect(given).toHaveLength(1);
    expect(given[0]!.maxRuns).toBe(MONTH_MAX_RUNS);
    expect(MONTH_MAX_RUNS).toBeGreaterThan(100);
  });
});
