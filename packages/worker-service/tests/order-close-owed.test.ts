// A finished step's rows that could not be closed are closed at the
// order's next pass: the step does not run again, nothing is asked twice.
import { describe, expect, it, vi } from "vitest";
import {
  marketingAnswerAlarm, marketingMemoryStore,
} from "@payroll/marketing/marketing";
import { runJobs } from "../src/jobs";
import { orderNet } from "../src/order-net";
import { memoryRecords } from "../src/records";
import { SERVICE_DEFAULTS } from "../src/settings";
import type { JobPorts, JobResult, WebsiteOrderPorts }
  from "../src/types";

const WHY = "The logo is held: the final seat sent it back three times.";
const HELD: JobResult = { ok: false, code: "held", message: WHY,
  held: [{ order: "w1", matter: "logo", why: WHY,
    to: "account-manager",
    at: "2026-12-21T07:00:00Z" }] };

type Held = Extract<JobResult, { code: "held" }>;
type Store = ReturnType<typeof marketingMemoryStore>;

function world() {
  const real = marketingMemoryStore(), records = memoryRecords();
  const down = { replace: false, list: false };
  const yes = async () => ({ ok: true, lease: {} });
  const store = Object.assign(Object.create(real), {
    acquireRunLease: yes, renewRunLease: yes, releaseRunLease: yes,
    replace: async (...a: Parameters<Store["replace"]>) => down.replace
      ? { ok: false, code: "unavailable", message: "store down" }
      : real.replace(...a),
    list: async (...a: Parameters<Store["list"]>) => down.list
      ? { ok: false, code: "unavailable", message: "store down" }
      : real.list(...a) }) as Store;
  const told: unknown[] = [];
  const run = { n: 0, result: HELD as JobResult };
  const website: WebsiteOrderPorts = { orders: async () => ["w1"],
    state: async () => ({ step: "build" }),
    maySpend: async () => ({ ok: true }),
    run: async () => { run.n += 1; return run.result; } };
  const env = { records, settings: SERVICE_DEFAULTS, owner: "t",
    host: { run: {}, ports: { store, notify: { put: async (
      _c: string, n: unknown) => { told.push(n); return { ok: true }; } } } },
    ports: { platforms: async () => [], posts: async () => [],
      websiteOrders: website } as unknown as JobPorts } as never;
  const at = (day: number) => `2026-12-${21 + day}T08:00:00.000Z`;
  /** One pass, as the service makes it: the jobs, then the net. */
  const pass = async (day: number) => {
    await runJobs(env, "cafe", at(day));
    await orderNet(env, "cafe", at(day));
  };
  const rows = async () => {
    const l = await real.list("cafe", "alarm", () => true);
    return l.ok ? l.records.map((r) => r.record) : [];
  };
  const open = async () => (await rows()).filter((a) =>
    !a.closedAt && a.subject.startsWith("run "));
  /** Held, answered "go on", and the step then runs well. */
  const answeredThenDone = async (fail: "replace" | "list") => {
    await pass(0);
    const [row] = await rows();
    await marketingAnswerAlarm(real, "cafe", "talk-held", row!.subject,
      at(0), "account-manager",
      { kind: "action", words: "Fixed; build it again.", goOn: true });
    run.result = { ok: true };
    down[fail] = true;
    await pass(1);
    down[fail] = false;
    return row!.subject;
  };
  return { pass, rows, open, at, run, told, records, answeredThenDone, down };
}

const quiet = () => vi.spyOn(process.stderr, "write")
  .mockReturnValue(true);

describe("a row left open on a finished step", () => {
  it("is closed at the next pass when the write had failed", async () => {
    const said = quiet();
    try {
      const w = world();
      await w.answeredThenDone("replace");
      expect(await w.open()).toHaveLength(1);
      const before = { runs: w.run.n, told: w.told.length,
        rows: (await w.rows()).length };
      await w.pass(2);
      expect(await w.open()).toEqual([]);
      expect({ runs: w.run.n, told: w.told.length,
        rows: (await w.rows()).length }).toEqual(before);
    } finally { said.mockRestore(); }
  });
  it("stays owed while the store is down, pass after pass", async () => {
    const said = quiet();
    try {
      const w = world();
      w.down.list = false;
      await w.answeredThenDone("replace");
      w.down.replace = true;
      await w.pass(2);
      expect(await w.open()).toHaveLength(1);
      w.down.replace = false;
      await w.pass(3);
      expect(await w.open()).toEqual([]);
      expect(w.run.n).toBe(2);
    } finally { said.mockRestore(); }
  });
  it("of a clock's hold: the finished step is not run again", async () => {
    const said = quiet();
    try {
      const w = world();
      w.run.result = { ...HELD, held: [{ ...(HELD as Held).held[0]!,
        clock: true }] } as JobResult;
      await w.pass(0);
      w.run.result = { ok: true };
      w.down.replace = true;
      await w.pass(1);
      w.down.replace = false;
      await w.pass(2);
      await w.pass(3);
      expect(await w.open()).toEqual([]);
      expect(w.run.n).toBe(2);
    } finally { said.mockRestore(); }
  });
  it("is left alone where the order is held by it again", async () => {
    const said = quiet();
    try {
      const w = world();
      const alarm = await w.answeredThenDone("replace");
      await w.records.put("website-order", "cafe/w1",
        { step: "build", since: "2026-12-23T00:00:00Z",
          held: [{ alarm, matter: "logo" }] });
      await orderNet({ records: w.records, host: { ports: {} } } as never,
        "cafe", "2026-12-23T08:00:00.000Z");
      expect(await w.open()).toHaveLength(1);
    } finally { said.mockRestore(); }
  });
});
