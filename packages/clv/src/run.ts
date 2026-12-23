// Run the Python job as a separate process and check what it says.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ClvInput, ClvOutput } from "./schema";

const JOB = fileURLToPath(new URL("../py/clv_job.py", import.meta.url));

export type RunOptions = {
  /** Python with py/requirements.txt installed. */
  python?: string;
  seed?: number;
  /** Fewer draws: for tests and quick looks, not for a client report. */
  fast?: boolean;
  timeoutMs?: number;
};

export class ClvError extends Error {}

export function pythonPath(given?: string): string {
  const env = process.env["CLV_PYTHON"];
  return given ?? (env && existsSync(env) ? env : "python3");
}

function exec(python: string, args: string[], body: string,
  timeoutMs: number): Promise<{ code: number; out: string; err: string }> {
  return new Promise((resolve, reject) => {
    const p = spawn(python, [JOB, ...args], {
      stdio: ["pipe", "pipe", "pipe"], timeout: timeoutMs,
    });
    let out = "";
    let err = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (err += d));
    p.on("error", reject);
    // A job that exits early closes the pipe: its exit code says why.
    p.stdin.on("error", () => {});
    p.on("close", (code) => resolve({ code: code ?? 1, out, err }));
    p.stdin.end(body);
  });
}

export async function runClv(
  input: ClvInput, opts: RunOptions = {}): Promise<ClvOutput> {
  const body = JSON.stringify(ClvInput.parse(input));
  const args = ["--seed", String(opts.seed ?? 1)];
  if (opts.fast) args.push("--fast");
  const r = await exec(pythonPath(opts.python), args, body,
    opts.timeoutMs ?? 20 * 60_000);
  const line = r.out.trim().split("\n").pop() ?? "";
  if (r.code === 2) throw new ClvError(JSON.parse(line).error);
  if (r.code !== 0) {
    throw new ClvError(`the job failed: ${r.err.slice(-400)}`);
  }
  return ClvOutput.parse(JSON.parse(line));
}
