// A screen the agency captured of the client's own product is recorded
// from the order, with source, date and permission; a file nothing
// accounts for still has no record.
import { createHash } from "node:crypto";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { fileSiteAssets } from "../src/site-assets";

const bytes = (s: string) => Buffer.from(s);
const sha = (s: string) => createHash("sha256").update(s).digest("hex");

describe("agency captures", () => {
  it("records the captured file and no other", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "captures-"));
    writeFileSync(path.join(dir, "order.json"), JSON.stringify({
      agencyCaptures: [{ file: "screens/a.png", sha256: sha("shot"),
        source: "a local run", date: "2026-12-21",
        allowedBy: "LEDGER 4pm" }] }));
    const made: Record<string, unknown>[] = [];
    const store = { list: async () => ({ ok: true, records: [] }),
      create: async (_c: string, _k: string, r: Record<string, unknown>) => {
        made.push(r);
        return { ok: true };
      } };
    const h = { ports: { store }, time: { iso: () =>
      "2026-12-22T09:00:00.000Z" } };
    await fileSiteAssets(h as never, "client-1", "C-0001-J001", dir, [
      { path: "assets/a.png", bytes: bytes("shot") },
      { path: "assets/b.png", bytes: bytes("other") }]);
    expect(made).toHaveLength(1);
    expect(made[0]).toMatchObject({ path: "assets/a.png",
      origin: "agency-capture", source: "a local run",
      capturedOn: "2026-12-21", allowedBy: "LEDGER 4pm" });
  });
});
