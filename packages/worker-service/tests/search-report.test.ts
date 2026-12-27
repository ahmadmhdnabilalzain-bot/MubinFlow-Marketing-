// The monthly report a monthly search order sold: made when the first
// month after the hand-over is over, filed, told to the client once in
// their languages, on the real job over 80 days.
import { describe, expect, it } from "vitest";
import { queuedMessages } from "../src/client-messages";
import { JOBS } from "../src/jobs-table";
import { memoryRecords } from "../src/records";
import { orderNet } from "../src/order-net";
import { SERVICE_DEFAULTS } from "../src/settings";
import {
  recordClientAct, recordClientStep, searchJobs, startSearchOrder,
  type SearchJobPorts,
} from "../src/search-jobs";
import type { SearchOrder } from "../src/search-order";
import { gateApprover, searchRules } from "../src/search-adapters";
import type { JobPorts } from "../src/types";
import approvals from "../../../org/approvals.json" with { type: "json" };
import { sending } from "./sender-kit";

const C = "c1", DAY = 86_400_000;
const START = Date.parse("2026-12-20T08:00:00Z");
const at = (d: number) => new Date(START + d * DAY).toISOString();

function rig(report = async () => "Your month in search: steady.") {
  const records = sending(memoryRecords());
  let asked = 0;
  const ports: SearchJobPorts = { rules: searchRules(approvals),
    seen: async (_o, work) => ({ brief: "b", client: "c", work }),
    audit: async (s) => (s === "audit-onpage" ? [{ id: "title-missing",
      level: "high", owner: "seo-specialist", count: 1,
      evidence: [{ url: "https://x.example/" }] }] : []),
    approve: gateApprover(),
    store: async () => undefined,
    storeZip: async () => "zip-ref",
    report: async () => { asked += 1; return report(); } };
  const e = { records, settings: SERVICE_DEFAULTS, owner: "t",
    ports: { searchOrders: ports } as unknown as JobPorts,
    host: { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
      store: { get: async () => ({ ok: false, code: "not-found" }),
        list: async () => ({ ok: true, records: [] }),
        acquireRunLease: async () => ({ ok: true }),
        releaseRunLease: async () => ({ ok: true }) } } } } as never;
  const row = JOBS.find((j) => j.id === "search-order")!;
  return { records, e, row, asked: () => asked,
    order: async () => (await records.get<SearchOrder>("search-order",
      `${C}/S1`))!,
    sent: async () => (await queuedMessages(records, C))
      .filter((m) => m.key.endsWith("/report")) };
}

/** Sold, paid and approved on day 0; then every day for `to` days. */
async function run(r: ReturnType<typeof rig>, to = 80) {
  await startSearchOrder(r.records, C, "S1", "https://x.example/", true,
    undefined, ["en", "ar"]);
  for (const [s, p] of [["brief"], ["readback", "yes"],
    ["payment", "evt"]] as const) {
    await recordClientStep(r.records, C, "S1", s, p);
  }
  await searchJobs(r.e, r.row, C, at(0));
  await recordClientAct(r.e, C, "S1", at(0), { kind: "approve" });
  const days: number[] = [];
  for (let d = 0; d <= to; d += 1) {
    await searchJobs(r.e, r.row, C, at(d));
    await orderNet(r.e, C, at(d));
    if ((await r.sent()).length > days.length) days.push(d);
  }
  return days;
}

describe("the monthly report", () => {
  it("is told once, when the month after the hand-over is over",
    async () => {
      const r = rig();
      expect(await run(r)).toEqual([31]);
      const [m] = await r.sent();
      expect(m!.ar.length).toBeGreaterThan(0);
      expect(m!.link).toBe("/client/messages/report/S1");
      const o = await r.order();
      expect(o.report?.text).toContain("steady");
      expect(o.done).toContain("monthly-report");
      expect(o.closed).toBeFalsy();
      expect(o.stuck).toBeUndefined();
      expect(r.asked()).toBe(1);
    });

  it("is not asked again, nor told twice, after a restart", async () => {
    const r = rig();
    await run(r, 40);
    for (let d = 41; d < 60; d += 1) await searchJobs(r.e, r.row, C, at(d));
    expect(r.asked()).toBe(1);
    expect(await r.sent()).toHaveLength(1);
  });

  it("is told only once it is filed", async () => {
    let fail = true;
    const r = rig(async () => {
      if (fail) { fail = false; throw new Error("model down"); }
      return "second try";
    });
    await run(r);
    expect(await r.sent()).toHaveLength(1);
    expect((await r.order()).report?.text).toContain("second try");
  });

  it("leaves no delay line while it waits for its month", async () => {
    const r = rig();
    await run(r, 25);
    expect((await queuedMessages(r.records, C)).filter((m) =>
      m.kind === "delay")).toEqual([]);
  });
});
