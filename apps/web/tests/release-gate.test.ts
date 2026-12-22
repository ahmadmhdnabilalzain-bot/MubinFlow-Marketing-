import { describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { releaseGate, HELD } from "../src/server/build-gate";

// LEDGER 4qh: the zip leaves only while the build folder is still the
// approved one; our team is told, the client is given no reason.
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "release-"));
vi.spyOn(console, "error").mockImplementation(() => {});

const kit = (told: unknown[]) => ({ ports: { notify: { put:
  async (_c: string, n: unknown) => { told.push(n); return { ok: true }; } },
store: { get: async () => ({ ok: true, record: { kind: "website" } }),
  list: async () => ({ ok: true, records: [] }) } } }) as never;

describe("a finished site's release (4qh)", () => {
  it("is refused, and our team told, when nothing approved it",
    async () => {
      process.env["MARKETING_ORDERS_DIR"] = dir;
      fs.mkdirSync(path.join(dir, "c-1"), { recursive: true });
      fs.writeFileSync(path.join(dir, "c-1", "order.json"),
        JSON.stringify({ conceptPath: "cards" }));
      const told: unknown[] = [];
      expect(await releaseGate(kit(told), "c-1", "J-1")).toBe(HELD);
      expect(told).toEqual([expect.objectContaining({
        to: { kind: "operator" } })]);
      delete process.env["MARKETING_ORDERS_DIR"];
    });
});
