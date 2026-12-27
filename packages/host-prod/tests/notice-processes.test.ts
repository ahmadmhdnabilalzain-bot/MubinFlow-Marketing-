// The team's notices are kept in the database: one process of the
// production host puts, another reads, and the same key is one notice.
import { spawnSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";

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
