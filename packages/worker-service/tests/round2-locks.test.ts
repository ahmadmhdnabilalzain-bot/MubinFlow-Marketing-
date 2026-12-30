// The search tick and the client's acts take turns on one order, and a
// campaign start is on record before it is sent.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { JOBS } from "../src/jobs-table";
import { withOrderLock } from "../src/order-lock";
import { fileRecords, memoryRecords } from "../src/records";
import { gateApprover, searchRules } from "../src/search-adapters";
import {
  recordClientStep, searchJobs, startSearchOrder, type SearchJobPorts,
} from "../src/search-jobs";
import type { SearchOrder } from "../src/search-order";
import { SERVICE_DEFAULTS } from "../src/settings";
import type { JobPorts } from "../src/types";
import { piece, rig } from "./schedule-kit";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const rules = searchRules(JSON.parse(readFileSync(new URL(
  "../../../org/approvals.json", import.meta.url), "utf8")));
const later = () => new Promise((f) => setTimeout(f, 30));

describe("an act on the order the tick is working on", () => {
  it("waits its turn and is not written over", async () => {
    const records = memoryRecords();
    let acted: Promise<unknown> | undefined;
    const log: string[] = [];
    const ports: SearchJobPorts = { rules, approve: gateApprover(),
      seen: async (_o: unknown, work: string) =>
        ({ brief: "b", client: "c", work }),
      store: async () => undefined,
    storeZip: async () => "zips/c1/stand-in.zip", audit: async () => {
        acted ??= recordClientStep(records, "c1", "S1", "payment", "p2")
          .then(() => log.push("act"));
        await later();
        log.push("read");
        return []; } };
    const e = { records, settings: SERVICE_DEFAULTS, owner: "t",
      ports: { searchOrders: ports } as unknown as JobPorts,
      host: { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
        store: { get: async () => ({ ok: false }) } } } } as never;
    await startSearchOrder(records, "c1", "S1",
      "https://client.example/", false, undefined, ["en", "ar"]);
    await recordClientStep(records, "c1", "S1", "brief");
    await recordClientStep(records, "c1", "S1", "readback", "yes");
    await recordClientStep(records, "c1", "S1", "payment", "p1");
    await searchJobs(e, JOBS.find((j) => j.id === "search-order")!, "c1",
      "2026-12-20T08:00:00Z");
    log.push("ticked");
    await acted;
    // the act waited for the tick's write, not only for the read
    expect(log.at(-1)).toBe("act");
    expect(log.indexOf("act")).toBeGreaterThan(log.lastIndexOf("read"));
  });

  it("takes turns across processes over the same folder", async () => {
    const folder = mkdtempSync(path.join(tmpdir(), "lock-"));
    const a = fileRecords(folder), b = fileRecords(folder);
    const log: string[] = [];
    const turn = (r: typeof a, who: string) => withOrderLock(r, "c1/o1",
      async () => { log.push(`in-${who}`); await later();
        log.push(`out-${who}`); }, { ttlMs: 2000, local: false });
    await Promise.all([turn(a, "a"), turn(b, "b")]);
    expect(log.map((x) => x.split("-")[0])).toEqual(
      ["in", "out", "in", "out"]);
  });
});

describe("a campaign start", () => {
  const run = async (fail: (n: number) => Error | undefined) => {
    const t = rig({ pieces: [piece({ approval: { how: "client-signed-in",
      at: "2026-12-20T09:00:00Z", fingerprint: "f1" } })],
    approval: { by: "client", at: "2026-12-21T09:00:00Z",
      campaign: "c1", dailyAed: 50, days: 4 } as never });
    const onRecord: unknown[] = [];
    let calls = 0;
    const real = t.ports.zernio.startCampaign;
    t.ports.zernio.startCampaign = async (...a) => {
      calls += 1;
      onRecord.push(await t.records.get("schedule-order",
        "demo-bakery/o1"));
      const x = fail(calls);
      if (x) throw x;
      return real(...a);
    };
    await t.tick("2026-12-21T06:00:00Z");
    await t.drain("2026-12-21T06:01:00Z");
    for (let h = 10; h < 14; h++) await t.tick(`2026-12-21T${h}:00:00Z`);
    return { t, calls: () => calls, onRecord };
  };

  it("is on record before it is sent", async () => {
    const r = await run(() => undefined);
    expect(r.calls()).toBe(1);
    expect(JSON.stringify(r.onRecord[0])).toContain('"starting"');
  });
  it("whose answer was lost is never sent again", async () => {
    const r = await run(() => new Error("socket hang up"));
    expect(r.calls()).toBe(1);
    const q = await r.t.records.list<{ kind: string }>("senior-queue");
    expect(q.map((x) => x.value.kind)).toEqual(["campaign-unconfirmed"]);
  });
  it("the platform refused outright is tried again", async () => {
    const r = await run((n) => n === 1
      ? new Error("campaign failed: 400") : undefined);
    expect(r.calls()).toBe(2);
  });
});
