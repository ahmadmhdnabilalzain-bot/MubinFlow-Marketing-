// The queue's finishing jobs: two works that share a piece and a key are
// two jobs, and a job queued before the key named its work is found by
// its own job and period alone.
import { enqueue } from "@payroll/marketing-queue";
import { describe, expect, it } from "vitest";
import { finishOpen, queuedFinishJobs } from "../src/finish-jobs";
import { CLIENT, freshDb, host } from "./kit";

const run = (jobNumber: string, period = "2026-12") =>
  ({ task: { jobNumber, period } }) as never;
const input = { piece: "reel-1", timeline: "t" };
const record = (id: string): any => ({ id, client: CLIENT,
  piece: "reel-1", key: "key-1", act: "grade", engine: "blender",
  state: "running", at: "2026-12-07T09:00:00.000Z" });

async function jobs() {
  const db = await freshDb();
  await (await host(db)).close();
  const now = () => Date.now();
  const push = async (w: any) => enqueue(db, now, { id: `u-${w.key}`,
    client: w.client, kind: w.kind, uniqueKey: w.key,
    payload: w.payload });
  return { db, push, jobs: queuedFinishJobs(db, push, now) };
}

describe("the queue's finishing jobs and their work", () => {
  it("keeps two works' jobs apart", async () => {
    const { jobs: q } = await jobs();
    const job = { ...record("j1"), scope: "C-0001-J001/2026-12" };
    await q.start(job, async (j) => j,
      { job, run: run("C-0001-J001"), input });
    expect(await q.byKey(CLIENT, "reel-1", "key-1",
      "C-0001-J002/2026-12")).toBeNull();
    expect((await q.byKey(CLIENT, "reel-1", "key-1", job.scope))!.id)
      .toBe("j1");
  });

  it("finds a job queued under the bare key by its own run", async () => {
    const { push, jobs: q } = await jobs();
    await push({ client: CLIENT, kind: "finish-act",
      key: "finish:reel-1:key-1", payload: { job: record("old"),
        run: run("C-0001-J001"), input } });
    const own = "C-0001-J001/2026-12";
    expect((await q.byKey(CLIENT, "reel-1", "key-1", own))!)
      .toMatchObject({ id: "old", scope: own });
    for (const other of ["C-0001-J002/2026-12", "C-0001-J001/2027-01",
      "2026-12"]) {
      expect(await q.byKey(CLIENT, "reel-1", "key-1", other)).toBeNull();
    }
    expect((await q.byId(CLIENT, "old"))!.scope).toBe(own);
  });

  it("says a piece is still being finished, for its order alone",
    async () => {
      const { db, jobs: q } = await jobs();
      const open = (piece: string, job?: string) =>
        finishOpen(db, CLIENT, piece, job);
      expect(await open("reel-1", "C-0001-J001")).toBe(false);
      const job = { ...record("j1"), scope: "C-0001-J001/2026-12" };
      await q.start(job, async (j) => j,
        { job, run: run("C-0001-J001"), input });
      expect(await open("reel-1", "C-0001-J001")).toBe(true);
      expect(await open("reel-1")).toBe(true);
      expect(await open("reel-1", "C-0001-J002")).toBe(false);
      expect(await open("reel-2", "C-0001-J001")).toBe(false);
      await db.query("update queue_units set state = 'done'");
      expect(await open("reel-1", "C-0001-J001")).toBe(false);
    });
});
