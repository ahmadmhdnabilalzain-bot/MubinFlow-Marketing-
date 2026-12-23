// Run the Python job as a separate process and check what it says.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Input, Output } from "./schema";

const PY = fileURLToPath(new URL("../py", import.meta.url));

export type RunOptions = {
  /** Python with py/requirements.txt installed. */
  python?: string;
  /** A JSON file of recorded answers (offline). Omit for live models. */
  recorded?: string;
  timeoutMs?: number;
};

export class NlpError extends Error {}

export function pythonPath(given?: string): string {
  const env = process.env["ARABIC_NLP_PYTHON"];
  return given ?? (env && existsSync(env) ? env : "python3");
}

function exec(python: string, args: string[], body: string,
  timeoutMs: number): Promise<{ code: number; out: string; err: string }> {
  return new Promise((resolve, reject) => {
    const p = spawn(python, ["job.py", ...args], {
      cwd: PY, stdio: ["pipe", "pipe", "pipe"], timeout: timeoutMs,
    });
    let out = "";
    let err = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (err += d));
    p.on("error", reject);
    p.on("close", (code) => resolve({ code: code ?? 1, out, err }));
    // The exit code says what happened; a closed pipe adds nothing.
    p.stdin.on("error", () => {});
    p.stdin.end(body);
  });
}

export async function analyseComments(
  input: Input, opts: RunOptions = {}): Promise<Output> {
  const body = JSON.stringify(Input.parse(input));
  const args = opts.recorded ? ["--recorded", opts.recorded] : ["--live"];
  const r = await exec(pythonPath(opts.python), args, body,
    opts.timeoutMs ?? 10 * 60_000);
  const line = r.out.trim().split("\n").pop() ?? "";
  if (r.code === 2) throw new NlpError(JSON.parse(line).error);
  if (r.code !== 0) {
    throw new NlpError(`the job failed: ${r.err.slice(-400)}`);
  }
  return Output.parse(JSON.parse(line));
}
