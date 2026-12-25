// The disk clean over the job folders: only old interrupted-write
// leftovers, never a made file, and nothing removed unless switched on.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { diskCleanJob } from "@payroll/marketing-worker-service";
import { tempDisk } from "../src/job-temp-files";

const DAY = 24 * 3600_000;

function folder() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "temps-"));
  const job = path.join(root, "clients", "C-0001", "jobs",
    "C-0001-J001-reel", "delivery");
  fs.mkdirSync(job, { recursive: true });
  const put = (name: string, ageDays: number) => {
    const file = path.join(job, name);
    fs.writeFileSync(file, "x");
    const t = new Date(Date.now() - ageDays * DAY);
    fs.utimesSync(file, t, t);
    return file;
  };
  const files = { old: put("cut.mp4.12.part", 3), tmp: put("a.json.7.tmp", 3),
    fresh: put("b.json.8.tmp", 0), made: put("final.mp4", 30),
    record: put("final.record.json", 30) };
  const other = path.join(root, "clients", "C-0002", "jobs", "C-0002-J001-x");
  fs.mkdirSync(other, { recursive: true });
  fs.writeFileSync(path.join(other, "z.tmp"), "x");
  fs.symlinkSync(files.made, path.join(job, "link.tmp"));
  return { root, job, files };
}

const numberOf = async (c: string) => c === "cafe" ? "C-0001" : null;
const left = (job: string) => fs.readdirSync(job).sort();

describe("the job folders' temporary files", () => {
  it("are only reported by a dry run", async () => {
    const f = folder();
    const got = await diskCleanJob(tempDisk(f.root, numberOf))("cafe", "s");
    expect(got).toMatchObject({ ok: true,
      note: expect.stringContaining("dry run: 2 file(s)") });
    expect(left(f.job)).toHaveLength(6);
    fs.rmSync(f.root, { recursive: true });
  });
  it("go when switched on; nothing made and nothing fresh", async () => {
    const f = folder();
    const got = await diskCleanJob(tempDisk(f.root, numberOf),
      { dryRun: false })("cafe", "s");
    expect(got).toMatchObject({ ok: true,
      note: expect.stringContaining("2 file(s)") });
    expect(left(f.job)).toEqual(["b.json.8.tmp", "final.mp4",
      "final.record.json", "link.tmp"]);
    fs.rmSync(f.root, { recursive: true });
  });
  it("of a client with no number are none", async () => {
    const f = folder();
    expect(await tempDisk(f.root, numberOf).files("nobody")).toEqual([]);
    fs.rmSync(f.root, { recursive: true });
  });
  it("cannot be removed outside the job folders", async () => {
    const f = folder();
    const disk = tempDisk(f.root, numberOf);
    for (const bad of [f.files.made, "/etc/hostname",
      path.join(f.root, "clients", "C-0002", "jobs", "C-0002-J001-x",
        "z.tmp")]) {
      await expect(disk.remove("cafe", bad)).rejects.toThrow();
    }
    expect(fs.existsSync(f.files.made)).toBe(true);
    await expect(disk.store("cafe", {} as never)).resolves
      .toMatchObject({ ok: false });
    fs.rmSync(f.root, { recursive: true });
  });
});
