// The finishing proof: about twenty seconds from made-up footage (the
// studio's scene route, at 960x540), ten shots, every join the Blender
// engine builds, a grade and a look, two studio layers and three
// sound tracks (a bed that ducks under a voice, a voice, three hits).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { ffmpeg } from "../../src/ff";
import { gradeSchema } from "../../src/grade";
import { writeCube } from "../../src/lut";
import type { TimelineIn } from "../../src/timeline";
import { shot } from "./footage";

const cam = (x: number, zoom: number) => ({ x, y: 0.5, zoom });
const DIR = path.join(os.tmpdir(), "edit-proof-footage");

async function tone(name: string, graph: string, secs: number) {
  const out = path.join(DIR, `${name}.wav`);
  if (fs.existsSync(out)) return out;
  await ffmpeg(["-f", "lavfi", "-i", `${graph}:d=${secs}:s=48000`,
    "-ac", "2", out]);
  return out;
}

/** The footage and sound files of the proof. */
export async function proofFiles() {
  fs.mkdirSync(DIR, { recursive: true });
  const hd = { w: 960, h: 540, dur: 4 };
  const s: Record<string, string> = {};
  s.a1 = await shot("hd-a1", { ...hd, cam: cam(0.5, 1) },
    { clapAt: 0.4, seed: 1 });
  s.a2 = await shot("hd-a2", { ...hd, cam: cam(0.35, 1.5) },
    { clapAt: 0.8, seed: 2 });
  s.a3 = await shot("hd-a3", { ...hd, cam: cam(0.65, 1.3) },
    { clapAt: 0.5, seed: 3 });
  // half speed on a 30 film needs 60 frames a second of its own
  s.slow = await shot("hd-slow", { ...hd, cam: cam(0.35, 1.5) },
    { clapAt: 0.8, seed: 2 }, 60);
  s.warm = await shot("hd-warm", { ...hd, cast: [1, 0.84, 0.62] },
    { clapAt: 0.5, seed: 5 });
  s.cool = await shot("hd-cool", { ...hd, cast: [0.68, 0.84, 1] },
    { clapAt: 0.5, seed: 6 });
  s.music = await tone("p-music", "aevalsrc='0.25*sin(2*PI*220*t)+0.2*"
    + "sin(2*PI*277*t)+0.2*sin(2*PI*330*t)'", 22);
  s.voice = await tone("p-voice", "aevalsrc='0.5*sin(2*PI*180*t)*"
    + "(0.5+0.5*sin(2*PI*3.5*t))'", 6);
  s.hit = await tone("p-hit", "aevalsrc='0.9*sin(2*PI*70*t)*exp(-6*t)'", 1);
  const cube = path.join(DIR, "p-look.cube");
  writeCube(cube, gradeSchema.parse({ temperature: -0.12, contrast: 1.12,
    gamma: 0.95 }));
  return { files: s, cube };
}

const c = (id: string, source: string, from: number, to: number,
  more: Record<string, unknown> = {}) => ({ id, source, in: from, out: to,
  ...more });
const j = (kind: string, seconds: number, props = {}) => ({ join: {
  kind, seconds, props } });

/** The proof's timeline over those files. */
export function proofTimeline(f: Awaited<ReturnType<typeof proofFiles>>):
TimelineIn {
  const { files: s, cube } = f;
  const ids = ["a1", "a2", "a3", "slow", "warm", "cool", "music",
    "voice", "hit"];
  return { title: "finishing proof", canvas: { width: 960, height: 540,
    fps: 30 }, sources: ids.map((id) => ({ id, path: s[id] as string })),
  tracks: [{ id: "v1", kind: "video", items: [
    c("c1", "a1", 0, 3.4),
    c("c2", "a1", 1, 3.4, { reframe: { x: 0.7, y: 0.45, zoom: 2 },
      ...j("dissolve", 0.5) }),
    c("c3", "slow", 0.5, 2, { speed: 50, ...j("push", 0.5,
      { direction: "left" }) }),
    c("c4", "warm", 0, 3, { ramp: { at: 0.5, seconds: 0.9, to: 300,
      ease: "sineInOut", back: false, holdSeconds: 0 },
    ...j("whip", 0.4, { direction: "left" }) }),
    c("c5", "cool", 0.5, 3, { reverse: true, grade: { temperature: 0.18 },
      ...j("dip", 0.6, { color: [0, 0, 0] }) }),
    c("c6", "a3", 1, 2, { hold: 1.2, effect: "freeze", ...j("slide", 0.4,
      { direction: "right" }) }),
    c("c7", "a1", 0.5, 3, { reframe: { x: 0.3, y: 0.5, zoom: 1.5 },
      ...j("light-leak", 0.6) }),
    c("c8", "a2", 0.5, 3, { reframe: { x: 0.55, y: 0.5, zoom: 3 },
      ...j("luma", 0.6) }),
    c("c9", "warm", 1, 3.6, { grade: { saturation: 1.15 },
      ...j("zoom", 0.5) }),
    c("c10", "a3", 0.5, 3.3, j("wipe", 0.5)) ] },
  { id: "a1", kind: "audio", items: [{ id: "bed", source: "music", at: 0,
    gainDb: -12, fadeIn: 1, fadeOut: 2, duck: { by: "vo", db: -14,
      attack: 0.2, release: 0.5 } }] },
  { id: "a2", kind: "audio", items: [{ id: "vo", source: "voice", at: 5,
    gainDb: -4, fadeIn: 0.1, fadeOut: 0.3 }] },
  { id: "a3", kind: "audio", items: [3.1, 9.6, 14.2].map((at, i) => ({
    id: `hit${i}`, source: "hit", at, gainDb: -8 })) }],
  grade: { contrast: 1.08, saturation: 1.1, temperature: 0.05 },
  look: { lut: cube, strength: 0.6, protectSkin: false },
  layers: [{ id: "title", component: "headline", at: 0.4, seconds: 2.8,
    props: { text: { lang: "en", text: "Made up" }, panel: "none" } },
  { id: "lower", component: "headline", at: 8, seconds: 3,
    props: { text: { lang: "en", text: "Made-up cut" }, size: 64, y: 0.78,
      align: "start", panel: "none" } }] };
}
