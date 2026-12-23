// Run the Python job as a separate process and check what it says.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import {
  ClusterInput, ClusterOutput, CommentInput, CommentOutput,
  DupeInput, DupeOutput,
} from "./schema";

const JOB = fileURLToPath(new URL("../py/topics_job.py", import.meta.url));

export type RunOptions = {
  /** Python with py/requirements.txt installed. */
  python?: string;
  /** "e5" is the model; "hash" needs no weights (tests, quick looks). */
  embedder?: "e5" | "hash";
  timeoutMs?: number;
};

export class TopicsError extends Error {}

export function pythonPath(given?: string): string {
  const env = process.env["TOPICS_PYTHON"];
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
    p.on("close", (code) => resolve({ code: code ?? 1, out, err }));
    // The exit code says what happened; a closed pipe adds nothing.
    p.stdin.on("error", () => {});
    p.stdin.end(body);
  });
}

async function call<T extends z.ZodType>(task: string, input: object,
  out: T, o: RunOptions): Promise<z.infer<T>> {
  const body = JSON.stringify({ task, ...input });
  const r = await exec(pythonPath(o.python),
    ["--embedder", o.embedder ?? "e5"], body, o.timeoutMs ?? 10 * 60_000);
  const line = r.out.trim().split("\n").pop() ?? "";
  if (r.code === 2) throw new TopicsError(JSON.parse(line).error);
  if (r.code !== 0) {
    throw new TopicsError(`the job failed: ${r.err.slice(-400)}`);
  }
  return out.parse(JSON.parse(line));
}

/** Keyword clusters and a topical map. */
export const clusterKeywords = (input: ClusterInput, o: RunOptions = {}) =>
  call("cluster", ClusterInput.parse(input), ClusterOutput, o);

/** Comment topics per month, with new topics flagged. */
export const commentTopics = (input: CommentInput, o: RunOptions = {}) =>
  call("comments", CommentInput.parse(input), CommentOutput, o);

/** Near-duplicate pages and cannibalised keywords (no model needed). */
export const findDuplicates = (input: DupeInput, o: RunOptions = {}) =>
  call("dupes", DupeInput.parse(input), DupeOutput, o);
