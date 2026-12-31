// A job or step no agent is declared for is said out loud (owner's order,
// task 4): its row is the operations manager's and says why. Never no
// row, and never a row with no seat.
import { describe, expect, it, vi } from "vitest";
import { memoryRecords } from "../src/records";
import { watchReading } from "../src/readings";
import { recordStops } from "../src/stops";
import { triageMatter } from "../src/triage";

// the clock table with no agent on any row
vi.mock("../src/jobs-table", async (real) => ({ ...await real<object>(),
  jobAgent: () => undefined }));

const AT = "2026-12-07T04:00:00.000Z";

function env() {
  const records = memoryRecords();
  const e = { records, ports: {} } as never;
  const rows = async () => (await records.list<{ seat?: string;
    reasons: string[] }>("senior-queue", "")).map((m) => m.value);
  return { e, rows };
}

const said = (what: string) => expect.objectContaining({
  seat: "operations-manager",
  reasons: expect.arrayContaining([`no agent is declared for ${what}`]) });

describe("a job or step with no declared agent", () => {
  it("a stopped step is filed, not dropped", async () => {
    const { e, rows } = env();
    await recordStops(e, "demo", [{ job: "schedule-order:o1",
      slot: "o1:nonsense", state: "gave-up", why: "boom" }], AT);
    expect(await rows()).toEqual([said("schedule/nonsense")]);
  });

  it("a job that gave up names who looks", async () => {
    const { e, rows } = env();
    await triageMatter(e, "demo", { job: "mystery-order:o1",
      slot: "guess" }, AT);
    expect(await rows()).toEqual([said("mystery/guess")]);
  });

  it("a reading missed for a day names who looks", async () => {
    const { e, rows } = env();
    await watchReading(e, { client: "demo", job: "read-day", slot: "s",
      state: "retrying", failingSince: "2026-12-05T04:00:00.000Z",
      lastError: "down" } as never, undefined, AT);
    expect(await rows()).toEqual([said("read-day/s")]);
  });
});
