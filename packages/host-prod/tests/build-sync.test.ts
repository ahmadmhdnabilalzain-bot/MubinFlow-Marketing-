// The newest build on the order is what is saved and published, however
// the step that made it ended: a failed comparison, or a crash.
import { describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const saved = vi.hoisted(() => [] as number[]);
const docs = vi.hoisted(() => [] as object[]);
vi.mock("@payroll/marketing/marketing", () => ({
  marketingSaveVersion: async (_e: unknown, _by: unknown,
    d: { envelope: { version: number } }) => {
    saved.push(d.envelope.version);
    docs.push({ record: { ...d, jobNumber: "C-0001-J001" } });
    return { ok: true };
  } }));
const { syncBuild } = await import("../src/build-record");

const rec = (finished: string) => ({ artifact: "website-build",
  buildDir: "build", finished });

function world() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sync-"));
  const file = path.join(dir, "order.json");
  const builds = path.join(dir, "served");
  const kv = new Map<string, string>();
  const h = { time: { iso: () => "2026-12-22T00:00:00Z" },
    db: { query: async (q: string, p: string[]) => {
      if (q.startsWith("select")) {
        const v = kv.get(p[0]!);
        return { rows: v ? [{ value: v }] : [] };
      }
      kv.set(p[0]!, p[1]!);
      return { rows: [] };
    } },
    ports: { store: { list: async (_c: string, _k: string,
      f: (d: object) => boolean) => ({ ok: true, records: docs.filter(
      (d) => f((d as { record: object }).record)) }) } } };
  const build = (n: number) => {
    fs.mkdirSync(path.join(dir, "build"), { recursive: true });
    fs.mkdirSync(path.join(dir, "docs"), { recursive: true });
    fs.writeFileSync(path.join(dir, "build", "index.html"), `v${n}`);
    fs.writeFileSync(path.join(dir, "docs", `website-build-${n}.json`),
      JSON.stringify({ envelope: { artifact: "website-build",
        version: n }, body: {} }));
    fs.writeFileSync(file, JSON.stringify({ records:
      Array.from({ length: n }, (_, i) => rec(`r${i}`)) }));
  };
  const sync = () => syncBuild(h as never, { builds, client: "demo",
    job: "C-0001-J001", file });
  const served = () => fs.readFileSync(path.join(builds, "c-0001-j001",
    "index.html"), "utf8");
  return { build, sync, served };
}

describe("the newest build is saved and published once", () => {
  it("catches up after any ending and then does nothing", async () => {
    const w = world();
    w.build(1);
    await w.sync();
    w.build(2);
    await w.sync();
    await w.sync();
    expect(saved).toEqual([1, 2]);
    expect(w.served()).toBe("v2");
    // each filing carries the hash of what was built then
    const hashes = docs.map((d) => (d as { record: {
      body: { contentHash?: string } } }).record.body.contentHash);
    expect(hashes).toEqual([expect.stringMatching(/^[0-9a-f]{64}$/),
      expect.stringMatching(/^[0-9a-f]{64}$/)]);
    expect(hashes[0]).not.toBe(hashes[1]);
  });
});
