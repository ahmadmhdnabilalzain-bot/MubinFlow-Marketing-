// Run the Python job as a separate process and check what it says.
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  Language, SpeechSpans, Wer, WordList,
} from "./schema";

const JOB = fileURLToPath(new URL("../py/captions_job.py", import.meta.url));

export class CaptionsError extends Error {}

export type RunOptions = {
  /** Python with py/requirements.txt installed. */
  python?: string;
  timeoutMs?: number;
  /** A saved answer to read instead of running the job. Tests and
   * offline work use this; nothing is downloaded or run. */
  recorded?: string;
};

export function pythonPath(given?: string): string {
  const env = process.env["CAPTIONS_PYTHON"];
  return given ?? (env && existsSync(env) ? env : "python3");
}

function exec(python: string, args: string[], timeoutMs: number) {
  return new Promise<{ code: number; out: string; err: string }>(
    (resolve, reject) => {
      const p = spawn(python, [JOB, ...args], { timeout: timeoutMs });
      let out = "";
      let err = "";
      p.stdout.on("data", (d) => (out += d));
      p.stderr.on("data", (d) => (err += d));
      p.on("error", reject);
      p.on("close", (code) => resolve({ code: code ?? 1, out, err }));
    },
  );
}

async function call(args: string[], o: RunOptions): Promise<unknown> {
  if (o.recorded) return JSON.parse(readFileSync(o.recorded, "utf8"));
  const r = await exec(pythonPath(o.python), args, o.timeoutMs ?? 30 * 60_000);
  const line = r.out.trim().split("\n").pop() ?? "";
  if (r.code === 2) throw new CaptionsError(JSON.parse(line).error);
  if (r.code !== 0) {
    throw new CaptionsError(`the job failed: ${r.err.slice(-400)}`);
  }
  return JSON.parse(line);
}

export type TranscribeOptions = RunOptions & {
  engine?: "auto" | "whisperx" | "faster-whisper";
  /** Whisper model name or folder. The weights' licence is the
   * model's own: see README.md. */
  model?: string;
};

export async function transcribe(
  audio: string, language: Language, o: TranscribeOptions = {},
): Promise<WordList> {
  const args = ["transcribe", "--audio", audio, "--lang", language,
    "--engine", o.engine ?? "auto", "--model", o.model ?? "small"];
  return WordList.parse(await call(args, o));
}

export async function speechSpans(
  audio: string, o: RunOptions = {},
): Promise<SpeechSpans> {
  return SpeechSpans.parse(await call(["vad", "--audio", audio], o));
}

export async function wordErrorRate(
  reference: string, hypothesis: string, language: Language,
  o: RunOptions = {},
): Promise<Wer> {
  const args = ["wer", "--lang", language, "--ref", reference,
    "--hyp", hypothesis];
  return Wer.parse(await call(args, o));
}
