// One metered Claude call that may carry pictures (LEDGER 4na, 4nb):
// the seat of every judge and reader that once sat on Gemini. The call
// is the Claude command line with stream-json input, so a picture goes
// as an image block; it passes the usage gateway (`gatedCommand`): a
// job and a step, refused past the job's cap, one usage line with the
// model and the cost the command reports. A film is never sent: it is
// read as a few stills, sampled by ffmpeg.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnClaude } from "./claude-spawn.mjs";
import { gatedCommand } from "./usage.mjs";

/** What one call is held at against the cap, by model (the first runs:
 * Opus 0.065, Sonnet 0.03 a call, doubled; pictures add to it). */
export const ESTIMATE_USD = { opus: 0.3, sonnet: 0.12, haiku: 0.04 };
export const aliasOf = (m) => /opus/.test(m) ? "opus"
  : /haiku/.test(m) ? "haiku" : "sonnet";
export const FILM_FRAMES = 6;
const KINDS = { ".png": "image/png", ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif" };

/** `n` stills spread over a film (mp4 or webm), as {name, bytes}. */
export function filmFrames(name, bytes, n = FILM_FRAMES) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "claude-film-"));
  try {
    const src = path.join(dir, `film${path.extname(name) || ".mp4"}`);
    fs.writeFileSync(src, bytes);
    const secs = Number(execFileSync("ffprobe", ["-v", "error",
      "-show_entries", "format=duration", "-of", "csv=p=0", src],
    { encoding: "utf8" }).trim()) || 1;
    return Array.from({ length: n }, (_, i) => {
      const out = path.join(dir, `f${i}.jpg`);
      execFileSync("ffmpeg", ["-y", "-v", "error", "-ss",
        String((secs * (i + 0.5)) / n), "-i", src, "-frames:v", "1",
        "-vf", "scale=960:-2", out]);
      return { name: `${name} frame ${i + 1} of ${n}`,
        bytes: new Uint8Array(fs.readFileSync(out)), type: "image/jpeg" };
    });
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

/** The content blocks of one message: each file named, then shown. */
export function contentOf(task, files = []) {
  const blocks = [];
  const show = (f, type) => {
    blocks.push({ type: "text", text: `[${f.name}]` }, { type: "image",
      source: { type: "base64", media_type: type,
        data: Buffer.from(f.bytes).toString("base64") } });
  };
  for (const f of files) {
    const type = f.type ?? KINDS[path.extname(f.name).toLowerCase()];
    if (type) show(f, type);
    else if (/\.(mp4|webm|mov)$/i.test(f.name)) {
      for (const s of filmFrames(f.name, f.bytes)) show(s, s.type);
    } else throw new Error(`${f.name}: not a picture or a film`);
  }
  return [...blocks, { type: "text", text: task }];
}

function run(alias, system, content) {
  return new Promise((resolve, reject) => {
    const args = ["-p", "--model", alias, "--input-format", "stream-json",
      "--output-format", "stream-json", "--verbose", "--tools", "",
      "--no-session-persistence"];
    if (system) args.push("--system-prompt", system);
    const p = spawnClaude(args);
    let out = ""; let err = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (err += d));
    p.on("error", reject);
    p.on("close", (c) => {
      const line = out.split("\n").filter((l) => l.includes('"result"'))
        .map((l) => { try { return JSON.parse(l); } catch { return null; } })
        .findLast((j) => j?.type === "result");
      if (line) return resolve(line);
      reject(new Error(`claude exited ${c}: ${(err || out).slice(-300)}`));
    });
    p.stdin.end(`${JSON.stringify({ type: "user", message: { role: "user",
      content } })}\n`);
  });
}

/** One call: { text, costUsd, model }. Throws when the model that
 * answered is not the one asked for. Needs `withUsage` around it. */
export async function claudeAsk({ model, system = "", task, files = [] }) {
  const alias = aliasOf(model);
  const content = contentOf(task, files);
  return gatedCommand({ provider: "anthropic", model,
    estimateUsd: ESTIMATE_USD[alias] }, async () => {
    const j = await run(alias, system, content);
    if (j.is_error) throw new Error(`claude failed: ${j.result}`);
    const served = Object.keys(j.modelUsage ?? {});
    const at = served.find((m) => m.startsWith(model.replace(/\[.*$/, "")));
    if (!at) throw new Error(`asked for ${model}, served by ${served}`);
    const u = j.usage ?? {};
    return { text: j.result, costUsd: j.total_cost_usd ?? 0, model: at,
      requestId: j.session_id, units: { tokensIn: (u.input_tokens ?? 0)
        + (u.cache_creation_input_tokens ?? 0)
        + (u.cache_read_input_tokens ?? 0),
      tokensOut: u.output_tokens ?? 0 } };
  });
}
