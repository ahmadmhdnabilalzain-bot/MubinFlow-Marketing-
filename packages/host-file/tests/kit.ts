import { execFile } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { afterAll } from "vitest";

const run = promisify(execFile);
const dirs: string[] = [];

/** A new folder under the system's temp folder, removed afterwards. */
export async function tempDir(): Promise<string> {
  const d = await mkdtemp(join(tmpdir(), "mf-test-"));
  dirs.push(d);
  return d;
}

afterAll(async () => {
  for (const d of dirs) await rm(d, { recursive: true, force: true });
});

/** Runs a script of this package in a new process; says what it
 * printed last (as JSON) and how it ended. */
export async function child(script: string, ...args: string[]): Promise<{
  out: any; signal: string | null; code: number | null;
}> {
  const file = new URL(`./${script}`, import.meta.url).pathname;
  try {
    const r = await run("node", ["--import", "tsx", file, ...args],
      { timeout: 110_000, maxBuffer: 64 * 1024 * 1024 });
    return { out: last(r.stdout), signal: null, code: 0 };
  } catch (e: any) {
    return { out: last(e.stdout ?? ""), signal: e.signal ?? null,
      code: e.code ?? null };
  }
}

const last = (s: string) => {
  const line = s.trim().split("\n").filter(Boolean).pop();
  return line ? JSON.parse(line) : null;
};
