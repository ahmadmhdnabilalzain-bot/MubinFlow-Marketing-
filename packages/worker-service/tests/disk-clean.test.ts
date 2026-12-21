import { describe, expect, it } from "vitest";
import { cleanDisk, diskCleanJob, planClean, type DiskPorts,
  type FileKind, type MonthRow, type WorkFile } from "../src/disk-clean";
import { dueSlot, JOBS } from "../src/jobs-table";

const GB = 1024 ** 3;
const KINDS: FileKind[] = ["take", "join", "render", "final", "other"];

/** Seven months, the oldest first; the newest still waiting. */
function world(n = 7) {
  const months: MonthRow[] = Array.from({ length: n }, (_, i) => ({
    month: `m${i + 1}`, approvedAt: i === n - 1 ? null
      : `2026-0${i + 1}-15T10:00:00Z` }));
  const files: WorkFile[] = months.flatMap((m) => KINDS.map((kind) => ({
    path: `${m.month}/${kind}.bin`, month: m.month, kind,
    bytes: kind === "final" ? 1 * GB / 4 : GB / 2, stored: false })));
  return { months, files };
}

function ports(w: ReturnType<typeof world>, o: { used?: number;
  storeBytes?: (f: WorkFile) => number; fail?: string } = {}) {
  const calls = { store: [] as string[], remove: [] as string[] };
  const p: DiskPorts = { files: async () => w.files,
    months: async () => w.months, usedBytes: async () => o.used ?? 10 * GB,
    store: async (_c, f) => {
      calls.store.push(f.path);
      if (o.fail && f.path.includes(o.fail)) return { ok: false,
        message: "storage refused" };
      return { ok: true, bytes: o.storeBytes?.(f) ?? f.bytes };
    },
    remove: async (_c, path) => { calls.remove.push(path); } };
  return { p, calls };
}

describe("the pod's disk clean-up (W-CAPACITY round 2)", () => {
  it("a dry run reports the plan and touches nothing", async () => {
    const { p, calls } = ports(world());
    const r = await cleanDisk("acme-co", p, { dryRun: true });
    expect(r.dryRun).toBe(true);
    expect(r.plan.move.length).toBeGreaterThan(0);
    expect(calls).toEqual({ store: [], remove: [] });
    expect((await cleanDisk("acme-co", p)).dryRun).toBe(true);
  });

  it("keeps the newest five approved months, moves the older", () => {
    const w = world(8); // seven approved, one waiting
    const plan = planClean(w.files, w.months, 10 * GB);
    expect(plan.keep).toEqual(["m7", "m6", "m5", "m4", "m3"]);
    expect(new Set(plan.move.map((f) => f.month)))
      .toEqual(new Set(["m1", "m2"]));
  });

  it("never moves a final, nor anything but takes, joins, renders",
    async () => {
      const w = world(8);
      const { p, calls } = ports(w, { used: 55 * GB });
      await cleanDisk("acme-co", p, { dryRun: false });
      for (const path of [...calls.store, ...calls.remove]) {
        expect(path).toMatch(/\/(take|join|render)\.bin$/);
      }
      expect(calls.remove.length).toBeGreaterThan(0);
    });

  it("never touches a month the client has not approved", async () => {
    const w = world(8);
    const { p, calls } = ports(w, { used: 59 * GB });
    await cleanDisk("acme-co", p, { dryRun: false, keepMonths: 0 });
    expect([...calls.store, ...calls.remove].some((x) =>
      x.startsWith("m8/"))).toBe(false);
  });

  it("removes a file only after storage holds all of it", async () => {
    const w = world(8);
    const bad = ports(w, { fail: "m1/take" });
    const r = await cleanDisk("acme-co", bad.p, { dryRun: false });
    expect(r.failed.map((f) => f.path)).toEqual(["m1/take.bin"]);
    expect(bad.calls.remove).not.toContain("m1/take.bin");
    expect(bad.calls.remove).toContain("m1/join.bin");
    const short = ports(w, { storeBytes: (f) => f.bytes - 1 });
    const s = await cleanDisk("acme-co", short.p, { dryRun: false });
    expect(short.calls.remove).toEqual([]);
    expect(s.failed.length).toBe(s.plan.move.length);
  });

  it("a file storage already holds is removed without a second copy",
    async () => {
      const w = world(8);
      for (const f of w.files) f.stored = true;
      const { p, calls } = ports(w);
      await cleanDisk("acme-co", p, { dryRun: false });
      expect(calls.store).toEqual([]);
      expect(calls.remove.length).toBeGreaterThan(0);
    });

  it("past the high-water mark older months go first, then stop", () => {
    const w = world(8);
    // each month moves 1.5 GB (take, join, render of 0.5 GB)
    const one = planClean(w.files, w.months, 49 * GB, { keepMonths: 5 });
    expect(new Set(one.move.map((f) => f.month))).toEqual(
      new Set(["m1"]));
    const two = planClean(w.files, w.months, 50 * GB, { keepMonths: 5 });
    expect(new Set(two.move.map((f) => f.month))).toEqual(
      new Set(["m1", "m2"]));
    const deep = planClean(w.files, w.months, 52 * GB,
      { highWaterBytes: 50 * GB });
    expect(deep.move.map((f) => f.month)[0]).toBe("m1");
  });

  it("the job is a daily clock job and says what it did", async () => {
    const row = JOBS.find((j) => j.id === "disk-clean")!;
    expect(row.every).toBe("day");
    expect(dueSlot(row, "2026-12-21T00:30:00Z", "Asia/Dubai"))
      .toBe("2026-12-21");
    const { p, calls } = ports(world(8));
    const dry = await diskCleanJob(p)("acme-co", "2026-12-21");
    expect(dry).toMatchObject({ ok: true });
    expect((dry as { note: string }).note).toContain("dry run");
    expect(calls.remove).toEqual([]);
    const live = await diskCleanJob(p, { dryRun: false })("acme-co", "s");
    expect((live as { note: string }).note).toContain("moved to storage");
    const sad = await diskCleanJob(ports(world(8), { fail: "take" }).p,
      { dryRun: false })("acme-co", "s");
    expect(sad).toMatchObject({ ok: false, code: "failed" });
  });
});
