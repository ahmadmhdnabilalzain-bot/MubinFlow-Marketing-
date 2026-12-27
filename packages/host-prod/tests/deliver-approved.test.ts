// The zip holds the build the client approved and no other: the real
// syncBuild publishes a newer one, and deliverDue must not pack it.
import { describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { deliverDue, type OrderDeps } from "../src/runner-orders";

vi.mock("@payroll/marketing/marketing", async (real) => ({
  ...await real<object>(),
  marketingSaveVersion: async () => ({ ok: true }) }));
const { syncBuild } = await import("../src/build-record");
vi.spyOn(console, "warn").mockImplementation(() => {});

const at = (n: number) => `2026-12-0${n}T10:00:00Z`;
const rec = (n: number) => ({ artifact: "website-build",
  buildDir: "build", finished: at(n) });
const stamp = (n: number) => `${n}|build|${at(n)}`;

function world() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "zip-"));
  const file = path.join(dir, "order.json");
  const builds = path.join(dir, "served");
  const kv = new Map<string, string>(), told: string[] = [];
  const sent: string[] = [];
  const h = { time: { iso: () => "2026-12-22T00:00:00Z" },
    db: { query: async (q: string, p: string[]) => {
      if (q.startsWith("select")) {
        const v = kv.get(p[0]!);
        return { rows: v ? [{ value: v }] : [] };
      }
      if (p[0]!.startsWith("svc/")) return { rows: [{}] };
      const had = kv.has(p[0]!);
      kv.set(p[0]!, p[1]!);
      return { rows: had ? [] : [{}] };
    } },
    ports: { store: {
      operatorViewClientIds: async () => ({ ok: true, clients: ["c"] }),
      get: async () => ({ ok: false }),
      list: async () => ({ ok: true, records: [] }) },
    notify: { put: async (c: string) => { told.push(c); } } } };
  // a step that wrongly says hand-over: the door checks for itself
  const tools = { picks: () => null, flow: null,
    jobNumberOf: () => "J-1", port: () => ({ orders: async () => ["o"],
      state: async () => ({ step: "hosting" }) }) };
  const d = { tools: tools as never, builds,
    files: () => ({ o: file }) } as OrderDeps;
  const build = async (n: number, reviewed: boolean) => {
    fs.mkdirSync(path.join(dir, "build"), { recursive: true });
    fs.writeFileSync(path.join(dir, "build", "index.html"), `v${n}`);
    fs.writeFileSync(file, JSON.stringify({
      records: Array.from({ length: n }, (_, i) => rec(i + 1)),
      approved: { at: at(1), version: 1, stamp: stamp(1) },
      pageReviews: (reviewed ? [1, n] : [1]).map((i) =>
        ({ record: stamp(i), outcome: "pass" })) }));
    await syncBuild(h as never, { builds, client: "c", job: "J-1", file });
  };
  const run = () => deliverDue(h as never, { ...d, builds,
    deliver: async (i) => {
      sent.push(new TextDecoder().decode(i.files.find((f) =>
        f.path === "index.html")!.bytes));
      return { ok: true };
    } });
  return { build, run, sent, told };
}

describe("the zip of a site built again after the approval", () => {
  for (const reviewed of [false, true]) {
    it(`is not packed (v2 reviewed: ${reviewed})`, async () => {
      const w = world();
      await w.build(1, false);
      await w.build(2, reviewed);
      await w.run();
      await w.run();
      expect(w.sent).toEqual([]);
      expect(w.told).toEqual(["c"]);
    });
  }
});
