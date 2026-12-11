// Make small test media in a temp folder; nothing is kept in git.
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export function tmp(): string {
  return mkdtempSync(join(tmpdir(), "vt-test-"));
}

export function ff(args: string[]): void {
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...args]);
}

function spec(src: string, secs: number, rate: number): string {
  const join = src.includes("=") ? ":" : "=";
  return `${src}${join}s=320x180:r=${rate}:d=${secs}`;
}

/** A clip of one source, e.g. "color=c=red" or "testsrc2". */
export function clip(path: string, src: string, secs: number): string {
  ff(["-f", "lavfi", "-i", spec(src, secs, 30),
    "-pix_fmt", "yuv420p", path]);
  return path;
}

/** Cuts at 2 s and 4 s: red, a moving pattern, black. */
export function threeShots(path: string): number[] {
  const src = ["color=c=red", "testsrc2", "color=c=black"];
  const args: string[] = [];
  for (const s of src) args.push("-f", "lavfi", "-i", spec(s, 2, 25));
  ff([...args, "-filter_complex", "concat=n=3:v=1:a=0",
    "-pix_fmt", "yuv420p", path]);
  return [2, 4];
}

/** A mono 16-bit WAV: a click each beat, louder on every fourth. */
export function clickTrack(path: string, bpm: number, secs: number):
  number[] {
  const rate = 22050;
  const pcm = new Int16Array(Math.floor(rate * secs));
  const times: number[] = [];
  const gap = 60 / bpm;
  for (let n = 0; n * gap < secs - 0.1; n++) {
    times.push(Math.round(n * gap * 1000) / 1000);
    const amp = n % 4 === 0 ? 0.9 : 0.4;
    const i0 = Math.floor(n * gap * rate);
    for (let i = 0; i < 1500 && i0 + i < pcm.length; i++) {
      const t = i / rate;
      pcm[i0 + i] = Math.round(32767 * amp * Math.exp(-t * 60) *
        Math.sin(2 * Math.PI * 1000 * t));
    }
  }
  const head = Buffer.alloc(44);
  head.write("RIFF", 0); head.writeUInt32LE(36 + pcm.length * 2, 4);
  head.write("WAVEfmt ", 8); head.writeUInt32LE(16, 16);
  head.writeUInt16LE(1, 20); head.writeUInt16LE(1, 22);
  head.writeUInt32LE(rate, 24); head.writeUInt32LE(rate * 2, 28);
  head.writeUInt16LE(2, 32); head.writeUInt16LE(16, 34);
  head.write("data", 36); head.writeUInt32LE(pcm.length * 2, 40);
  writeFileSync(path, Buffer.concat([head, Buffer.from(pcm.buffer)]));
  return times;
}

/** A steady tone: `db` is its peak level below full scale. */
export function tone(path: string, db: number, secs = 4): void {
  const gain = db + 18.06; // the sine source peaks at -18.06 dBFS
  ff(["-f", "lavfi", "-i", `sine=f=440:d=${secs}:sample_rate=48000`,
    "-af", `volume=${gain}dB`, path]);
}

/** Mean luma (0..255) of the frame nearest a time, via ffmpeg. */
export function meanLuma(path: string, at: number): number {
  const out = execFileSync("ffmpeg", ["-loglevel", "error", "-ss",
    String(at), "-i", path, "-frames:v", "1", "-vf", "scale=1:1",
    "-f", "rawvideo", "-pix_fmt", "gray", "-"]);
  return out[0]!;
}
