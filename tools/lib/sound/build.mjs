// Makes one sound: synthesise, normalise to its kind's target, write
// WAV + MP3 + cover, and return the catalogue row.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { peak, SR, scale, secs } from "./dsp.mjs";
import { encodeWav } from "./wav.mjs";
import { encodeMp3, gainFor, measure } from "./loudness.mjs";
import { TARGETS } from "./targets.mjs";
import { cover } from "./waveform.mjs";

export const sha256 = (b) => createHash("sha256").update(b).digest("hex");
const r1 = (v) => Math.round(v * 10) / 10;

/** Plain synthesis, brought to -6 dBFS peak so it can be measured. */
export function synth(rec) {
  const x = rec.make(rec.seed), p = peak(x);
  if (!(p > 0)) throw new Error(`${rec.slug} is silent`);
  return scale(x, 0.5 / p);
}

export async function renderOne(rec, dir) {
  const t = TARGETS[rec.kind], base = path.join(dir, rec.slug);
  const raw = synth(rec);
  fs.writeFileSync(`${base}.wav`, encodeWav(raw));
  const g = gainFor(await measure(`${base}.wav`), t);
  const x = scale(raw, 10 ** (g.db / 20));
  const wav = encodeWav(x);
  fs.writeFileSync(`${base}.wav`, wav);
  const m = await measure(`${base}.wav`);
  await encodeMp3(`${base}.wav`, `${base}.mp3`);
  const png = cover(x);
  fs.writeFileSync(`${base}.png`, png);
  return { slug: rec.slug, kind: rec.kind, tags: rec.tags,
    seconds: Math.round(secs(x) * 1000) / 1000,
    lufs: r1(m.lufs), truePeakDb: r1(m.truePeakDb),
    samplePeak: Math.round(peak(x) * 10000) / 10000,
    targetLufs: t.lufs, limited: g.limited,
    lufsBasis: secs(x) < 1 ? "padded to 1 s" : "integrated",
    origin: "synthesis", seed: rec.seed, sampleRate: SR,
    sha256: { wav: sha256(wav), mp3: sha256(fs.readFileSync(`${base}.mp3`)),
      png: sha256(png) } };
}
