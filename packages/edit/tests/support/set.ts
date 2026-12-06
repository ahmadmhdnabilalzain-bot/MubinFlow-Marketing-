// The proof's whole set of made-up footage, rendered once and cached.
import path from "node:path";
import os from "node:os";
import { ffmpeg } from "../../src/ff";
import { shot } from "./footage";

export type Set = Record<string, string>;

const cam = (x: number, zoom: number) => ({ x, y: 0.5, zoom });

/** The angles, takes and looks; the clap times are in the name's row. */
export async function makeSet(): Promise<Set> {
  const s: Set = {};
  const claps = { a1: 0.35, a2: 0.8, a3: 0.5 } as const;
  s.a1 = await shot("a1", { clapAt: claps.a1, cam: cam(0.5, 1) },
    { clapAt: claps.a1, seed: 1 });
  s.a2 = await shot("a2", { clapAt: claps.a2, cam: cam(0.35, 1.5) },
    { clapAt: claps.a2, seed: 2 });
  s.a3 = await shot("a3", { clapAt: claps.a3, cam: cam(0.65, 1.3) },
    { clapAt: claps.a3, seed: 3 });
  s.take1 = await shot("take1", { cam: cam(0.5, 1) }, { clapAt: 0.5 });
  s.take2 = await shot("take2", { cam: cam(0.5, 1), blur: 2.2 },
    { clapAt: 0.5, seed: 9 });
  s.dark = await shot("dark", { light: 0.3 }, { clapAt: 0.5, seed: 4 });
  s.warm = await shot("warm", { cast: [1, 0.84, 0.62] },
    { clapAt: 0.5, seed: 5 });
  s.cool = await shot("cool", { cast: [0.68, 0.84, 1] },
    { clapAt: 0.5, seed: 6 });
  s.shaky = await shot("shaky", { shake: 7 }, { clapAt: 0.5, seed: 7 });
  s.noisy = await noisy(s.a1);
  s.joined = await joined(s.a1, s.warm);
  return s;
}

const tmp = (n: string) => path.join(os.tmpdir(), "edit-proof-footage", n);

/** The first angle with grain added (FFmpeg's noise filter). */
async function noisy(src: string): Promise<string> {
  const out = tmp("noisy.mp4");
  await ffmpeg(["-i", src, "-vf", "noise=alls=26:allf=t+u:all_seed=3",
    "-c:v", "libx264", "-crf", "10", "-c:a", "copy", out]);
  return out;
}

/** Two different shots end to end: one hard cut, at 3 s. */
async function joined(a: string, b: string): Promise<string> {
  const out = tmp("joined.mp4");
  await ffmpeg(["-i", a, "-i", b, "-filter_complex",
    "[0:v][1:v]concat=n=2:v=1:a=0[v]", "-map", "[v]", "-c:v", "libx264",
    "-crf", "10", out]);
  return out;
}
