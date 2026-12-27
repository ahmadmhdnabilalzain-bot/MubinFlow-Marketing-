// The team's notices are kept in the database: one process puts, another
// reads, and the same key is one notice (the contract's own suite too).
import { spawnSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { notifyContract } from
  "../../marketing/tests/marketing/contracts/small";
import { openPgHost } from "@payroll/marketing-host-pg";
import { pgNotify } from "../src/notify-pg";
import { freshDb, host } from "./kit";

notifyContract(async () => {
  const db = await freshDb();
  const h = await host(db);
  return pgNotify(db, h.ports.clock, h.ids);
});

const HERE = import.meta.dirname;

describe("a notice put by the runner", () => {
  it("is read by another process, once for one key", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "notice-"));
    const run = (what: string) => {
      const r = spawnSync("npx", ["tsx", path.join(HERE, "notify-proc.ts"),
        dir, what], { cwd: path.join(HERE, ".."), encoding: "utf8" });
      if (r.status !== 0) throw new Error(r.stderr || r.stdout);
      return r.stdout.trim().split("\n").at(-1)!;
    };
    expect(run("put")).toBe("false");
    // as after a cut between the notice and the "told" mark
    expect(run("put")).toBe("true");
    expect(run("list")).toBe("team-queue,row,picture j-3");
  }, 120_000);
});

describe("a production start with the memory inbox", () => {
  it("is refused aloud", async () => {
    vi.stubEnv("NODE_ENV", "production");
    try {
      expect(await openPgHost(await freshDb()))
        .toMatchObject({ ok: false, message: expect.stringContaining(
          "needs a stored inbox") });
    } finally { vi.unstubAllEnvs(); }
  });
});
