import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { studyJobs } from "../src/study";
import type { ProdHost } from "../src/build";

describe("the field study's Google lookups", () => {
  it("are each written in the spend ledger", async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "review-spend-"));
    process.env["MF_SPEND_ROOT"] = root;
    let calls = 0;
    const h = { time: { iso: () => "2026-12-20T08:00:00Z" },
      db: { query: async () => ({ rows: [] }) },
      vendors: { mapsSource: { kind: "maps", gather: async () => {
        calls += 1;
        return { places: [], note: "answered" };
      } } },
      ports: { store: { get: async () => ({ ok: true,
        record: { sector: "bakery" } }) } } } as unknown as ProdHost;
    const r = await studyJobs(h).refreshRivals!("c1", "2026-Q4");
    delete process.env["MF_SPEND_ROOT"];
    expect(r.ok).toBe(true);
    const lines = fs.readdirSync(root).flatMap((f) => fs.readFileSync(
      path.join(root, f), "utf8").trim().split("\n"));
    expect(calls).toBeGreaterThan(0);
    expect(lines).toHaveLength(calls);
  });
});
