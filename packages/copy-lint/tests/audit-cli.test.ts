import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const cli = fileURLToPath(new URL("../src/cli.ts", import.meta.url));

describe("the command line", () => {
  it("reads the file named after --json", () => {
    const f = join(mkdtempSync(join(tmpdir(), "lint-")), "a.txt");
    writeFileSync(f, "We open at nine.");
    const r = spawnSync("node", ["--import", "tsx", cli, "--json", f],
      { encoding: "utf8" });
    expect(r.stdout).toContain('"verdict"');
  });
});
