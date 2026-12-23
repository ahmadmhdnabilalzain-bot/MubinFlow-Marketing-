// Speech to text, run locally. The port is small so tests can hand
// in recorded answers; the Whisper adapter loads weights from the
// package's own `.cache/` and never fetches them unless asked to.
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { promisify } from "node:util";
import type { Heard } from "./align";
import type { Lang } from "./normalise";
import { ffLimit } from "../../../tools/lib/ff-limit.mjs";

const exec = promisify(execFile);

export type Transcript = { words: Heard[]; text: string };
export interface Transcriber {
  transcribe(file: string, lang: Lang): Promise<Transcript>;
}

export const CACHE = join(import.meta.dirname, "..", ".cache");
export const DEFAULT_MODEL = "Xenova/whisper-small";

/** Whether the weights are already under `.cache/`. */
export function weightsPresent(model = DEFAULT_MODEL, cache = CACHE) {
  return existsSync(join(cache, model, "config.json"));
}

/** The file as 16 kHz mono float samples, which Whisper reads. */
export async function samples16k(file: string): Promise<Float32Array> {
  const args = ["-v", "error", "-i", file, "-vn", "-ac", "1", "-ar",
    "16000", "-f", "f32le", "-"];
  const r = await exec("ffmpeg", args, { encoding: "buffer",
    maxBuffer: 1 << 29, ...ffLimit("ffmpeg", args) });
  const b = r.stdout;
  return new Float32Array(b.buffer.slice(b.byteOffset,
    b.byteOffset + b.byteLength - (b.byteLength % 4)));
}

type Chunk = { text: string; timestamp: [number, number | null] };
type Pipe = (a: Float32Array, o: object) =>
  Promise<{ text: string; chunks?: Chunk[] }>;

/** Whisper weights through `@huggingface/transformers`. */
export function whisper(o: { model?: string; cache?: string;
  allowDownload?: boolean } = {}): Transcriber {
  const model = o.model ?? DEFAULT_MODEL;
  const cache = o.cache ?? CACHE;
  let pipe: Promise<Pipe> | undefined;
  const load = async (): Promise<Pipe> => {
    const t = await import("@huggingface/transformers");
    t.env.cacheDir = cache;
    t.env.localModelPath = cache;
    t.env.allowRemoteModels = o.allowDownload === true;
    t.env.allowLocalModels = true;
    return (await t.pipeline("automatic-speech-recognition", model,
      { dtype: "q8" })) as unknown as Pipe;
  };
  return { async transcribe(file, lang) {
    if (!o.allowDownload && !weightsPresent(model, cache)) {
      throw new Error(`weights for ${model} are not under ${cache}`);
    }
    pipe ??= load();
    const run = await pipe;
    const out = await run(await samples16k(file), {
      language: lang === "ar" ? "arabic" : "english", task: "transcribe",
      return_timestamps: "word", chunk_length_s: 30 });
    const words = (out.chunks ?? []).map((c) => ({
      word: c.text.trim(), start: c.timestamp[0],
      end: c.timestamp[1] ?? c.timestamp[0] }));
    return { words, text: out.text };
  } };
}
