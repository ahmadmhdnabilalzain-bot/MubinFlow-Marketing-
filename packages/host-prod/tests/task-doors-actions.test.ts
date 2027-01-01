// Action rows and the names of finishing work: a pass starts from the
// client's open rows, and two jobs' acts never meet on one row.
import { marketingFixture } from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";
import { actionRows } from "../src/action-rows";
import { queuedFinishJobs } from "../src/finish-jobs";
import { pgRecords } from "../src/kv";
import { rowNameOf } from "../src/work-names";
import { C, doorsHost, openRows, type H } from "./doors-kit";

async function action(h: H, id: string, state: string) {
  const w = await h.ports.store.create(C, "action", {
    ...marketingFixture("action"), id, client: C, state,
    idempotencyKey: `act-${id.slice(-6)}-send`,
    attempts: state === "done" ? 1 : 0 } as never);
  if (!w.ok) throw new Error(w.message);
}

async function done(h: H, id: string) {
  const a = await h.ports.store.get(C, "action", id);
  if (!a.ok) throw new Error(a.message);
  const w = await h.ports.store.replace(C, "action", { ...a.record,
    state: "done", attempts: 1 } as never, a.version);
  if (!w.ok) throw new Error(w.message);
}

/** The rows over the real store, with every read of an action noted. */
function watched(h: H) {
  const reads: string[] = [];
  const store = { ...h.ports.store,
    list: ((c: string, col: "action", f?: never) => {
      reads.push(`list ${col}`);
      return h.ports.store.list(c, col, f);
    }) as typeof h.ports.store.list,
    get: ((c: string, col: "action", id: string) => {
      reads.push(`get ${id}`);
      return h.ports.store.get(c, col, id);
    }) as typeof h.ports.store.get };
  const records = pgRecords(h.db, h.time.iso);
  return { reads, rows: actionRows(store, { records } as never,
    h.time.iso) };
}

const A = "5b0b5c58-0a1d-4c1e-8f3a-aaaaaaaaaaaa";
const B = "5b0b5c58-0a1d-4c1e-8f3a-bbbbbbbbbbbb";
const fault = (id: string) => ({ client: C, action: id,
  outcome: "put-back" as const, code: "worker-fault" });

describe("the row of an action", () => {
  it("is filed for a fault and closes only once it is done", async () => {
    const h = await doorsHost();
    await action(h, A, "stored");
    await action(h, B, "done");
    const { reads, rows } = watched(h);
    await rows.after(C, [fault(A)]);
    expect(await openRows(h)).toEqual([`action-${A}`]);
    reads.length = 0;
    await rows.after(C, []);
    expect(await openRows(h)).toEqual([`action-${A}`]);
    // the open row's action alone is read, never every done one
    expect(reads).toEqual([`get ${A}`]);
    await done(h, A);
    await rows.after(C, []);
    expect(await openRows(h)).toEqual([]);
    reads.length = 0;
    await rows.after(C, []);
    expect(reads).toEqual([]);
  });

  it("an action that cannot be read leaves its row open", async () => {
    const h = await doorsHost();
    await action(h, A, "stored");
    const { rows } = watched(h);
    await rows.after(C, [fault(A)]);
    h.ports.store.get = (async () => ({ ok: false, code: "unavailable",
      message: "down" })) as never;
    await expect(watched(h).rows.after(C, [])).rejects
      .toThrow(/cannot be read/);
    expect(await openRows(h)).toEqual([`action-${A}`]);
  });

  it("a pass that could not be judged is not done", async () => {
    const h = await doorsHost();
    const { rows } = watched(h);
    expect(await rows.after(C, [{ ...fault(A),
      code: "facts-unreadable" }])).toBe("facts-unreadable");
  });
});

const act = (job: string, period: string, engine = "blender") => ({
  job: { id: `${job}-${engine}`, client: C, piece: "reel-1", key: "k1",
    act: "grade", engine, state: "running", at: "2026-12-07T09:00:00Z" },
  run: { task: { period, jobNumber: job } },
  input: { piece: "reel-1", timeline: "t" } });

describe("the name of a finishing act", () => {
  it("tells two jobs, two periods and a draft apart", async () => {
    const h = await doorsHost();
    const jobs = queuedFinishJobs(h.db, h.queue.enqueue, h.time.ms);
    const all = [act("MF-1", "2026-12"), act("MF-2", "2026-12"),
      act("MF-1", "2027-01"), act("MF-1", "2026-12", "draft")];
    for (const [i, p] of all.entries()) {
      await jobs.start({ ...p.job, key: `k${i}` } as never,
        async (j) => j, p as never);
    }
    const units = (await h.db.query("select payload from queue_units "
      + "where kind = 'finish-act' order by seq")).rows;
    const names = units.map((u) => rowNameOf({ kind: "finish-act",
      payload: u.payload }));
    expect(new Set(names).size).toBe(4);
    // a fresh try of the same act is the same work
    expect(rowNameOf({ kind: "finish-act", payload: { ...all[0],
      job: { ...all[0]!.job, key: "k9", id: "other" } } }))
      .toBe(names[0]);
  });
});
