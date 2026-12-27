import { describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { releaseHeld } from "../src/release-hold";

// LEDGER 4qh: a zip is held when nothing approved the build folder.
vi.spyOn(console, "warn").mockImplementation(() => {});
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "hold-"));
const file = path.join(dir, "order.json");

const host = () => {
  const told: unknown[] = [], keys = new Set<string>();
  const h = { time: { iso: () => "2026-12-22T00:00:00.000Z" },
    db: { query: async (_q: string, p: string[]) => {
      const rows = keys.has(p[0]!) ? [] : [{ key: p[0] }];
      keys.add(p[0]!);
      return { rows };
    } },
    ports: { store: marketingMemoryStore(),
      notify: { put: async (_c: string, n: unknown) => {
      told.push(n); return { ok: true }; } } } };
  return { h: h as never, told };
};
const release = { client: "c-1", job: "J-1", file, builds: dir };

describe("the zip hold", () => {
  it("lets an order without pictures through", async () => {
    fs.writeFileSync(file, "{}");
    const { h, told } = host();
    expect(await releaseHeld(h, release)).toBe(false);
    expect(told).toEqual([]);
  });
  it("holds an unapproved picture order and tells the team once",
    async () => {
      fs.writeFileSync(file, JSON.stringify({ conceptPath: "cards" }));
      const { h, told } = host();
      expect(await releaseHeld(h, release)).toBe(true);
      expect(await releaseHeld(h, release)).toBe(true);
      expect(told).toHaveLength(1);
    });
});
