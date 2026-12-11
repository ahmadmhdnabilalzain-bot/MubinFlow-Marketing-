// The manifest of an extraction, and the check of frames against it.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { probe, type Probed } from "./probe";
import { nodeRun, type Run } from "./run";
import { Manifest, no, type Result } from "./types";

type Built = { source: string; outDir: string; fps: number;
  quality?: number; format?: "webp" | "jpeg"; run?: Run };

export function sha256(file: string): string {
  return createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

export async function buildManifest(o: Built, src: Probed):
  Promise<Result<Manifest>> {
  const names = fs.readdirSync(o.outDir)
    .filter((f) => /^frame-\d{5}\.(webp|jpg)$/.test(f)).sort();
  if (names.length < 2) return no("tool-failed", "fewer than two frames");
  const files = names.map((name) =>
    ({ name, bytes: fs.statSync(path.join(o.outDir, name)).size }));
  const first = await probe(path.join(o.outDir, names[0]!), o.run ?? nodeRun);
  if (!first.ok) return first;
  const format = names[0]!.endsWith(".webp") ? "webp" : "jpeg";
  const ext = format === "webp" ? "webp" : "jpg";
  const m = {
    version: 1 as const,
    source: { name: path.basename(o.source), sha256: sha256(o.source),
      bytes: fs.statSync(o.source).size, durationSec: src.durationSec,
      width: src.width, height: src.height, fps: src.fps },
    frames: { count: names.length, width: first.value.width,
      height: first.value.height, format, quality: o.quality ?? 78,
      fps: o.fps, pattern: `frame-%05d.${ext}` },
    files, totalBytes: files.reduce((a, f) => a + f.bytes, 0),
  };
  const v = Manifest.safeParse(m);
  return v.success ? { ok: true, value: v.data }
    : no("bad-input", v.error.message);
}

/** Every frame is there, in order from zero, at its recorded size. */
export function verifyFrames(dir: string, m: Manifest): Result<true> {
  if (m.files.length !== m.frames.count)
    return no("mismatch", "count differs from the file list");
  for (let i = 0; i < m.files.length; i++) {
    const f = m.files[i]!;
    const want = m.frames.pattern.replace("%05d", String(i).padStart(5, "0"));
    if (f.name !== want) return no("mismatch", `frame ${i} is ${f.name}`);
    const p = path.join(dir, f.name);
    if (!fs.existsSync(p)) return no("mismatch", `${f.name} is missing`);
    if (fs.statSync(p).size !== f.bytes)
      return no("mismatch", `${f.name} has changed size`);
  }
  return { ok: true, value: true };
}

/** The film is still the one the frames came from. */
export function sourceMatches(file: string, m: Manifest): boolean {
  return fs.existsSync(file) && sha256(file) === m.source.sha256;
}
