// Live run of the four steps from the Concat survey, through the real
// edit service and the real renderer, on 40 s clips. Prints measures.
//   node --import tsx docs/verification/concat-gap-live.mts <dir> <out>
// <dir> holds talk40.mp4 (speech with hum and hiss) and screen40.mp4
// (a clip moving over a green field); <out> receives the outputs.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { createEditService } from "../../packages/edit/src/service.ts";
import { rgbFrames } from "../../packages/edit/src/ff.ts";
import { noiseFloor } from "../../packages/edit/src/clean.ts";

const [dir = ".", out = "out"] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const abs = (f: string) => path.resolve(dir, f);
const svc = createEditService({ work: path.resolve(out, "work"),
  files: { local: async (r) => (fs.existsSync(r) ? r : null),
    keep: async (f, why) => { const d = path.resolve(out, why);
      fs.mkdirSync(d, { recursive: true });
      const t = path.join(d, path.basename(f));
      fs.copyFileSync(f, t); return t; } } });
const say = (k: string, v: unknown) => console.log(`${k}: `
  + JSON.stringify(v));

let tl: any = { canvas: { width: 540, height: 960, fps: 25 },
  sources: [{ id: "talk", path: abs("talk40.mp4") },
    { id: "screen", path: abs("screen40.mp4") }],
  tracks: [{ id: "v", kind: "video", items: [
    { id: "c-talk", source: "talk", in: 4, out: 24 },
    { id: "c-screen", source: "screen", in: 0, out: 16 }] }] };

async function step(name: string, op: object) {
  const t0 = Date.now();
  const r: any = await svc.try({ piece: "gap", timeline: tl, op });
  if (!r.ok) throw new Error(`${name}: ${r.code} ${r.message}`);
  tl = r.timeline;
  say(name, { seconds: (Date.now() - t0) / 1000, report: r.report });
}

const level = (f: string, ss: number, t: number) => Number(
  /mean_volume: (-?[\d.]+)/.exec(spawnSync("ffmpeg", ["-hide_banner",
    "-ss", String(ss), "-t", String(t), "-i", f, "-af", "volumedetect",
    "-f", "null", "-"], { encoding: "utf8" }).stderr)?.[1]);

await step("clean", { op: "clean", clip: "c-talk", strength: 7 });
await step("freeze", { op: "freeze", clip: "c-talk", at: 8, seconds: 2 });
await step("key", { op: "key", clip: "c-screen", key: {
  colour: "#00b140", similarity: 0.18, blend: 0.06, despill: true,
  behind: "#10202c" } });
await step("join", { op: "join", clip: "c-screen", kind:
  "whip-blur-push", seconds: 0.48 });
fs.writeFileSync(path.join(out, "timeline.json"), JSON.stringify(tl, null,
  1));

const t0 = Date.now();
const film: any = await svc.render({ piece: "gap", timeline: tl,
  mode: "draft" });
if (!film.ok) throw new Error(JSON.stringify(film));
say("render", { seconds: (Date.now() - t0) / 1000, file: film.file,
  measures: film.measures });

// freeze: the picture is one frame from 8 s to 10 s of the film
const px = async (s: number) => (await rgbFrames(film.file, { w: 54,
  h: 96, ss: s, t: 0.04 })).data[0]!;
const gap = (a: Uint8Array, b: Uint8Array) => a.reduce((s, v, i) =>
  s + Math.abs(v - b[i]!), 0) / a.length;
const [f8, f9, f99, f105] = [await px(8.1), await px(9), await px(9.9),
  await px(10.5)];
say("freeze", { gap8to9: gap(f8, f9), gap8to99: gap(f8, f99),
  gapAfter: gap(f99, f105) });

// key: no green is left, and the colour behind shows
const green = (a: Uint8Array) => { let n = 0;
  for (let i = 0; i < a.length; i += 3) {
    if (a[i + 1]! > a[i]! + 40 && a[i + 1]! > a[i + 2]! + 40) n++; }
  return n / (a.length / 3); };
const src = await rgbFrames(abs("screen40.mp4"), { w: 54, h: 96, ss: 8,
  t: 0.04 });
const keyed = await px(24);
say("key", { greenBefore: green(src.data[0]!), greenAfter: green(keyed),
  cornerRgb: [...keyed.slice(0, 3)] });

// join: the middle of the join is neither clip
const jt = 22 - 0.48 + 0.24;
const [before, mid, after] = [await px(jt - 0.5), await px(jt),
  await px(jt + 0.5)];
say("join", { midVsBefore: gap(mid, before), midVsAfter: gap(mid,
  after), beforeVsAfter: gap(before, after) });

// clean: the pauses of the speech, before and after, on the raw mix
const audio = path.join(out, "film.wav");
spawnSync("ffmpeg", ["-v", "error", "-y", "-i", film.file, "-vn",
  audio]);
// the film is levelled to its loudness after the mix, so compare the
// speech against its own pauses (a ratio), not the raw levels
const fb = await noiseFloor(abs("talk40.mp4"), 4, 20);
const fa = await noiseFloor(audio, 0, 20);
const sb = level(abs("talk40.mp4"), 4, 8);
const sa = level(audio, 0, 8);
say("clean", { floorBeforeDb: fb, floorAfterDb: fa, speechBeforeDb: sb,
  speechAfterDb: sa, speechOverPausesBeforeDb: sb - fb,
  speechOverPausesAfterDb: sa - fa });
