#!/usr/bin/env -S npx tsx
// audio-check <file> --script <file|text> --lang en|ar
//   [--lufs -16 --tp -1 --tol 1] [--model id] [--download] [--json]
import { readFile } from "node:fs/promises";
import { checkAudio } from "./check";
import type { Lang } from "./normalise";
import { whisper } from "./transcribe";

function flags(argv: string[]) {
  const f = new Map<string, string>();
  const rest: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (!a.startsWith("--")) { rest.push(a); continue; }
    const next = argv[i + 1];
    if (next === undefined || next.startsWith("--")) f.set(a, "true");
    else { f.set(a, next); i++; }
  }
  return { f, rest };
}

async function scriptText(v: string) {
  try { return await readFile(v, "utf8"); } catch { return v; }
}

async function main() {
  const { f, rest } = flags(process.argv.slice(2));
  const file = rest[0];
  const script = f.get("--script");
  const lang = f.get("--lang");
  if (!file || !script || (lang !== "en" && lang !== "ar")) {
    console.error("usage: audio-check <file> --script <file|text> "
      + "--lang en|ar [--lufs n --tp n --tol n] [--model id] "
      + "[--download] [--json]");
    process.exit(2);
  }
  const lufs = f.get("--lufs");
  const tp = f.get("--tp");
  const target = lufs !== undefined && tp !== undefined ? {
    targetLufs: Number(lufs), maxTruePeakDb: Number(tp),
    toleranceLu: Number(f.get("--tol") ?? 1) } : undefined;
  const model = f.get("--model");
  const transcriber = whisper({ ...(model ? { model } : {}),
    allowDownload: f.has("--download") });
  const r = await checkAudio({ file, script: await scriptText(script),
    lang: lang as Lang, ...(target ? { target } : {}) }, { transcriber });
  if (f.has("--json")) console.log(JSON.stringify(r, null, 2));
  else {
    console.log(`verdict: ${r.verdict}`);
    console.log(`read-back: ${r.readBack.verdict} - ${r.readBack.reason}`);
    for (const d of r.readBack.alignment?.diffs ?? []) {
      console.log(` ${JSON.stringify(d)}`);
    }
    if (r.loudness) {
      console.log(`loudness: ${r.loudness.verdict} ${r.loudness.lufs} `
        + `LUFS, ${r.loudness.truePeakDb} dBTP`);
      for (const x of r.loudness.reasons) console.log(` ${x}`);
    }
  }
  process.exit(r.verdict === "passed" ? 0 : 1);
}
void main();
