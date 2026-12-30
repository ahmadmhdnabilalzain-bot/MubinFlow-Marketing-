// A client whose order file a step holds is left to the next tick: the
// walk over the others never waits for it.
import { describe, expect, it } from "vitest";
import { createService } from "../src/service";
import { memoryRecords } from "../src/records";
import { addClient, fakeJobs, jobsOnly, open } from "./kit";

describe("a client whose order file is held", () => {
  it("is skipped this tick and taken the next", async () => {
    const p = await open();
    for (const c of ["demo-bakery", "demo-florist"]) await addClient(p, c);
    let busy = true;
    const touched: string[] = [];
    const host = { ...jobsOnly(p),
      fileBusy: async (c: string) => busy && c === "demo-bakery",
      collect: async (c: string) => { touched.push(c); } };
    const s = createService({ host, jobs: fakeJobs().ports,
      records: memoryRecords() });
    const first = await s.tick();
    expect(touched).toEqual(["demo-florist"]);
    expect(first.jobs.filter((j) => j.client === "demo-bakery"))
      .toEqual([]);
    busy = false;
    touched.length = 0;
    await s.tick();
    expect([...touched].sort()).toEqual(["demo-bakery", "demo-florist"]);
  }, 60_000);
});
