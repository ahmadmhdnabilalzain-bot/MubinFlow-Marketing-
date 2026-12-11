// Voice and music apart: runs py/separate.py as a separate job. The
// real backend is python-audio-separator (MIT) with a Demucs model
// whose weights are MIT. Weights come only when download is true.
import { execFile } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const exec = promisify(execFile);
const HERE = dirname(fileURLToPath(import.meta.url));

export const SEPARATOR_MODEL = "htdemucs.yaml";
export type Stems = { vocals: string; instrumental: string };
export type SeparateOptions = { model?: string; download?: boolean;
  backend?: "audio-separator" | "stub"; python?: string };

/** Splits `input` into a voice stem and a music stem inside `out`. */
export async function separate(input: string, out: string,
  o: SeparateOptions = {}): Promise<Stems> {
  const args = [join(HERE, "..", "py", "separate.py"), input,
    "--out", out, "--model", o.model ?? SEPARATOR_MODEL,
    "--backend", o.backend ?? "audio-separator"];
  if (o.download) args.push("--download");
  const r = await exec(o.python ?? "python3", args,
    { maxBuffer: 1 << 24 });
  const lines = String(r.stdout).trim().split("\n");
  return JSON.parse(lines[lines.length - 1]!) as Stems;
}
