import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { mkdtempSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";
import { marketingStoreShotLedger } from "@payroll/marketing/marketing";
import { openFileKit } from "../src/server/host-file";
import { firstShotOf } from "../src/server/data/first-shot";
import type { HostKit } from "../src/server/kit";

let kit: HostKit;
beforeAll(async () => {
  const folder = mkdtempSync(path.join(tmpdir(), "web-shot-"));
  const r = spawnSync("npx", ["tsx", "scripts/make-demo-run.ts", folder],
    { cwd: path.resolve(import.meta.dirname, ".."), encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr);
  const k = await openFileKit(folder);
  if ("error" in k) throw new Error(k.error);
  kit = k;
}, 120_000);
afterAll(async () => { await kit?.close(); });

const row = (n: number, service: string, agent: string) => ({
  client: "demo-bakery", piece: "k1", asset: `a${n}`, attempt: 1,
  agent, service, kind: "picture", estimate: 80_000, cost: 0,
  outcome: "pending" as const, at: "2026-12-11T09:00:00Z" });

describe("the operator's first-shot screen", () => {
  it("says too few until twenty assets, and aims, alarms and minimum",
    async () => {
      const log = marketingStoreShotLedger(kit.ports.store);
      for (let n = 1; n <= 5; n++) {
        await log.put(row(n, "marketing", "generation-specialist"));
        await log.settle("demo-bakery", "k1", `a${n}`, 1,
          { outcome: "used", cost: 80_000 });
      }
      const r = await firstShotOf(kit);
      if (!r.ok) throw new Error(r.message);
      expect(r.value.aim).toBe(0.9);
      expect(r.value.alarm).toBe(0.8);
      expect(r.value.minimum).toBe(20);
      expect(r.value.report.status).toBe("too-few");
      expect(r.value.report.assets).toBe(5);
    });
  it("reports the rate and the waste by agent, service and cause",
    async () => {
      const log = marketingStoreShotLedger(kit.ports.store);
      for (let n = 6; n <= 25; n++) {
        await log.put(row(n, n % 2 ? "marketing" : "logo-design",
          "generation-specialist"));
        const waste = n <= 8;
        await log.settle("demo-bakery", "k1", `a${n}`, 1, waste
          ? { outcome: "waste", cost: 40_000, cause: "brief-gap" }
          : { outcome: "used", cost: 80_000 });
      }
      const r = await firstShotOf(kit);
      if (!r.ok) throw new Error(r.message);
      const v = r.value.report;
      expect(v.assets).toBe(25);
      expect(v.firstShot).toBe(22);
      expect(v.status).toBe("below-aim");
      expect(v.wasteByCause).toEqual({
        "brief-gap": { count: 3, micros: 120_000 } });
      expect(Object.keys(v.byAgent)).toEqual(["generation-specialist"]);
      expect(Object.keys(v.byService).sort())
        .toEqual(["logo-design", "marketing"]);
    });
});
