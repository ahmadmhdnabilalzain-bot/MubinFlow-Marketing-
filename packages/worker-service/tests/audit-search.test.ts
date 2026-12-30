import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { JOBS } from "../src/jobs-table";
import { memoryRecords } from "../src/records";
import { SERVICE_DEFAULTS } from "../src/settings";
import type { JobPorts } from "../src/types";
import {
  recordClientStep, searchJobs, startSearchOrder, type SearchJobPorts,
} from "../src/search-jobs";
import type { SearchOrder } from "../src/search-order";
import { gateApprover, searchRules } from "../src/search-adapters";

const rules = searchRules(JSON.parse(readFileSync(new URL(
  "../../../org/approvals.json", import.meta.url), "utf8")));

describe("a payment made while another order is worked on", () => {
  it("is not written over by the tick", async () => {
    const records = memoryRecords();
    let paidNow = false;
    const ports: SearchJobPorts = { rules, approve: gateApprover(),
      seen: async (_o: unknown, work: string) =>
        ({ brief: "b", client: "c", work }),
      store: async () => undefined,
    storeZip: async () => "zips/c1/stand-in.zip", audit: async () => {
        if (!paidNow) { paidNow = true;
          await recordClientStep(records, "c1", "S2", "payment", "evt2"); }
        return []; } };
    const e = { records, settings: SERVICE_DEFAULTS, owner: "t",
      ports: { searchOrders: ports } as unknown as JobPorts,
      host: { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
        store: { get: async () => ({ ok: false }) } } } } as never;
    for (const id of ["S1", "S2"]) {
      await startSearchOrder(records, "c1", id,
        "https://client.example/", false, undefined, ["en", "ar"]);
      await recordClientStep(records, "c1", id, "brief");
      await recordClientStep(records, "c1", id, "readback", "yes");
    }
    await recordClientStep(records, "c1", "S1", "payment", "evt1");
    await searchJobs(e, JOBS.find((j) => j.id === "search-order")!, "c1",
      "2026-12-20T08:00:00Z");
    expect(paidNow).toBe(true);
    const s2 = await records.get<SearchOrder>("search-order", "c1/S2");
    expect(s2!.paid).toBe(true);
  });
});
