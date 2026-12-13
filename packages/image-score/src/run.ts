import { execFile } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import type { Scored } from "./screen";

export type ScorerName = "heuristic" | "imagereward" | "aesthetic";

export type PyResult = {
  file: string;
  scorer: string;
  aesthetic: number | null;
  fit: number | null;
  error?: string;
  /** Set when a requested scorer fell back to the statistics one. */
  fallback?: string;
};

/** Runs the Python job; tests hand in recorded output instead. */
export type Runner = (
  files: string[], scorer: ScorerName, prompt?: string,
) => Promise<PyResult[]>;

const PY = join(dirname(fileURLToPath(import.meta.url)), "..", "py");
const exec = promisify(execFile);

export const pythonRunner: Runner = async (files, scorer, prompt) => {
  const args = ["-I", join(PY, "score.py"), "--scorer", scorer,
    ...(prompt ? ["--prompt", prompt] : []), ...files];
  const python = process.env.IMAGE_SCORE_PYTHON || "python3";
  const { stdout } = await exec(python, args, {
    maxBuffer: 16 * 1024 * 1024,
  });
  return (JSON.parse(stdout) as { results: PyResult[] }).results;
};

export async function scoreFiles(
  files: string[],
  opts: { scorer?: ScorerName; prompt?: string; run?: Runner } = {},
): Promise<Scored[]> {
  const run = opts.run ?? pythonRunner;
  const rows = await run(files, opts.scorer ?? "heuristic", opts.prompt);
  return rows.map((r) => ({
    id: r.file, aesthetic: r.aesthetic, fit: r.fit,
    scorer: r.scorer, ...(r.fallback ? { fallback: r.fallback } : {}),
  }));
}
