import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { mkdtempSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";
import { openFileKit } from "../src/server/host-file";
import { documentFull } from "../src/server/data/docs";
import type { HostKit } from "../src/server/kit";

let kit: HostKit;
beforeAll(async () => {
  const folder = mkdtempSync(path.join(tmpdir(), "web-study-"));
  const r = spawnSync("npx", ["tsx", "scripts/make-demo-run.ts", folder],
    { cwd: path.resolve(import.meta.dirname, ".."), encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr);
  const k = await openFileKit(folder);
  if ("error" in k) throw new Error(k.error);
  kit = k;
}, 120_000);
afterAll(async () => { await kit?.close(); });

describe("the rivals' study", () => {
  it("is opened by the operator and refused to a client's person",
    async () => {
      const op = await documentFull(kit, "demo-bakery", "operator",
        "research-dossier", 1);
      expect(op.ok).toBe(true);
      const cl = await documentFull(kit, "demo-bakery", "client",
        "research-dossier", 1);
      expect(cl.ok).toBe(false);
      if (!cl.ok) expect(cl.code).toBe("not-permitted");
    });
});
