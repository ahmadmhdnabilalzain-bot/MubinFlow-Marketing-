// The live points seat charges a talk's own job, never one shared job.
import { describe, expect, it, vi } from "vitest";

const read = vi.fn(async (_e: unknown, _o: { job?: string }) =>
  async () => "{}");
vi.mock("../src/model-ask", () => ({ readerOf: read }));

describe("the live points seat", () => {
  it("names the talk's job, else the client's intake job", async () => {
    const stand = Symbol.for("mf.points-seat");
    const all = globalThis as { [k: symbol]: unknown };
    const was = all[stand];
    delete all[stand];
    try {
      const { pointsSeatOf } = await import("../src/points-seat");
      const seat = pointsSeatOf({}, {} as never);
      const a = { agent: "copywriter", task: "t", id: "t1",
        channel: "consult" };
      await seat({ ...a, client: "cafe", job: "C-0001-J001" });
      await seat({ ...a, client: "cafe" });
      const jobs = read.mock.calls.map((c) => c[1].job);
      expect(jobs[0]).toBe("C-0001-J001");
      expect(jobs[1]).toContain("cafe");
      expect(jobs[1]).not.toBe("INT-search-orders");
    } finally {
      all[stand] = was;
    }
  });
});
