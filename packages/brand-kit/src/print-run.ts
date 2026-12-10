// Print output, step 0: the way we call Ghostscript (free, GNU AGPL,
// installed as `gs`). We only run it as a separate program on files we
// write ourselves; we copy none of its code. Read 2026-12-10:
// https://ghostscript.readthedocs.io/en/latest/Use.html
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export class PrintRefused extends Error {
  constructor(msg: string) { super(msg); this.name = "PrintRefused"; }
}

export function gsVersion(): string | null {
  const r = spawnSync("gs", ["--version"], { encoding: "utf8" });
  return r.status === 0 ? r.stdout.trim() : null;
}

/** Run Ghostscript in a private temp folder; clean up after. */
export function withGs<T>(
  body: (dir: string, run: (args: string[]) => string) => T): T {
  if (!gsVersion()) {
    throw new PrintRefused("Ghostscript (gs) is not installed, so " +
      "no print file can be made here");
  }
  const dir = mkdtempSync(join(tmpdir(), "print-"));
  const run = (args: string[]): string => {
    const r = spawnSync("gs", ["-q", "-dBATCH", "-dNOPAUSE",
      "-dSAFER", ...args], { encoding: "utf8", cwd: dir });
    if (r.status !== 0) {
      throw new PrintRefused(`Ghostscript failed: ${r.stderr || r.stdout}`);
    }
    return r.stdout;
  };
  try { return body(dir, run); }
  finally { rmSync(dir, { recursive: true, force: true }); }
}
