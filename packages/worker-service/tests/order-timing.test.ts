import { describe, expect, it } from "vitest";
import { memoryRecords } from "../src/records";
import { noteStepTime, timeLeft } from "../src/order-timing";
import { queuedMessages } from "../src/client-messages";
import { loadTable, SEED_MINUTES } from "../src/step-times";
import type { JobEnv } from "../src/jobs";

const env = () => {
  const records = memoryRecords();
  return { records, e: { records } as unknown as JobEnv };
};

describe("the clock of an order (LEDGER 4xm)", () => {
  it("tells the minutes left from the table, in words", async () => {
    const { e } = env();
    expect(await timeLeft(e, ["website-visuals", "website-design",
      "website-motion", "website-build"])).toBe("about 38 minutes");
  });
  it("files a finished step's minutes, and no alert when on time",
    async () => {
      const { e, records } = env();
      await noteStepTime(e, "c1", "o1", "website-build", 14, "2026-12-21");
      expect((await records.list("triage")).length).toBe(0);
      expect((await records.get<{ samples: number[] }>("step-times",
        "website-build"))?.samples).toEqual([14]);
    });
  it("flags a slow run to the lead and tells the client nothing",
    async () => {
      const { e, records } = env();
      await noteStepTime(e, "c1", "o1", "website-build", 70, "2026-12-21");
      const t = await records.list<{ error: string; expectedMinutes: number;
        seat: string }>("triage");
      expect(t.map((x) => x.key)).toEqual(["c1/o1/website-build/slow"]);
      expect(t[0]!.value.error).toBe(
        "slow: website-build took 70 minutes, 15 expected");
      expect(t[0]!.value.expectedMinutes).toBe(15);
      expect(await queuedMessages(records)).toEqual([]);
    });
  it("moves the table once enough runs are in", async () => {
    const { e, records } = env();
    for (const m of [30, 32, 34]) {
      await noteStepTime(e, "c1", "o1", "website-design", m, "2026-12-21");
    }
    expect((await loadTable(records))["website-design"]).toBe(32);
    expect(SEED_MINUTES["website-design"]).toBe(10);
  });
});
