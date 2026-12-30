// A job resting after it gave up is freed by the person who marks its
// matter done: it runs at the next pass, once; failing again, it rests
// anew with a new matter (LEDGER 4qp, 5ef).
import { describe, expect, it } from "vitest";
import { finishItem, listQueue } from "../../host-prod/src/team-queue";
import { JOBS } from "../src/jobs-table";
import { orderJobs } from "../src/website-order";
import { SERVICE_DEFAULTS } from "../src/settings";
import { memoryRecords } from "../src/records";
import type { JobPorts, WebsiteOrderPorts } from "../src/types";

const HOUR = 3_600_000;
const who = { id: "p1", name: "A person" };

function rig() {
  let t = Date.parse("2026-12-07T04:00:00Z");
  const w = { ran: 0, works: false };
  const run = async () => {
    w.ran += 1;
    return w.works ? { ok: true as const }
      : { ok: false as const, code: "failed" as const, message: "boom" };
  };
  const websiteOrders: WebsiteOrderPorts = { orders: async () => ["o1"],
    state: async () => ({ step: "build-match" }),
    maySpend: async () => ({ ok: true }), run };
  const records = memoryRecords();
  const e = { records, settings: SERVICE_DEFAULTS, owner: "t",
    ports: { websiteOrders,
      tellOperations: async () => {} } as unknown as JobPorts,
    host: { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
      store: { get: async () => ({ ok: false }),
        list: async () => ({ ok: true, records: [] }),
        acquireRunLease: async () => ({ ok: true }),
        renewRunLease: async () => ({ ok: true }),
        releaseRunLease: async () => ({ ok: true }) } } } } as never;
  const row = JOBS.find((j) => j.id === "website-order")!;
  const at = () => new Date(t).toISOString();
  const pass = async (hours = 0.1) => {
    t += hours * HOUR;
    await orderJobs(e, row, "demo", at(), "Asia/Dubai");
  };
  const open = async () => (await listQueue(records))
    .filter((i) => i.state === "open");
  const done = async (ahead = 0) => {
    const [item] = await open();
    await finishItem(records, item!.id, who, "The disk is back.",
      new Date(t + ahead * HOUR).toISOString());
  };
  return { w, pass, open, done };
}

/** Six failures and on: the rest is a week, and nothing changes. */
async function resting() {
  const r = rig();
  for (let i = 0; i < 9; i++) await r.pass(200);
  await r.pass();
  return r;
}

describe("a resting job whose matter is marked done", () => {
  it("says so in the matter", async () => {
    const r = await resting();
    const [item] = await r.open();
    expect(item!.reasons.join(" ")).toContain(
      "Mark this done when the cause is gone; the work then goes on.");
  });

  it("runs at the next pass, once, and goes on", async () => {
    const r = await resting();
    const before = r.w.ran;
    await r.pass(200);
    expect(r.w.ran).toBe(before);
    r.w.works = true;
    await r.done();
    await r.pass();
    expect(r.w.ran).toBe(before + 1);
  });

  it("failing again, rests anew with a new matter", async () => {
    const r = await resting();
    const before = r.w.ran;
    const [first] = await r.open();
    await r.done();
    await r.pass();
    await r.pass();
    await r.pass(100);
    expect(r.w.ran).toBe(before + 1);
    const [second] = await r.open();
    expect(second!.at > first!.at).toBe(true);
  });
});

describe("a matter marked done with a time ahead of the runner", () => {
  it("frees the job once, not at every pass", async () => {
    const r = await resting();
    const before = r.w.ran;
    await r.done(100_000);
    for (let i = 0; i < 4; i++) await r.pass();
    expect(r.w.ran).toBe(before + 1);
    expect(await r.open()).toHaveLength(1);
  });
});
