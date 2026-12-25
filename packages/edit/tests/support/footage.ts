// The proof's footage: every shot is the studio's own render of the
// scene in scene.ts, with sound made by FFmpeg. Cached by look so a
// second run of the tests renders nothing.
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { marketingStudioRenderScene as renderScene }
  from "@payroll/marketing-studio";
import { ffmpeg } from "../../src/ff";
import { LOOK, writeScene, type Look } from "./scene";

const CACHE = path.join(os.tmpdir(), "edit-proof-footage");

export type Sound = { clapAt?: number; hum?: number; seed?: number } | null;

/** A clap (a noise burst that dies away) at `at`, over a room hum. */
async function addSound(video: string, out: string, dur: number,
  s: NonNullable<Sound>) {
  const at = s.clapAt ?? 0;
  const ms = Math.round(at * 1000);
  const graph = [`anoisesrc=d=${dur}:c=pink:a=0.03:r=48000:s=${s.seed ?? 1}`
    + `[bg]`, `anoisesrc=d=0.25:c=white:a=0.9:r=48000:s=${(s.seed ?? 1) + 7},`
    + `afade=t=out:d=0.25:curve=exp,adelay=${ms}|${ms},apad=whole_dur=${dur}`
    + `[cl]`, `[bg][cl]amix=inputs=2:normalize=0,aformat=channel_layouts=`
    + `mono[a]`].join(";");
  await ffmpeg(["-i", video, "-filter_complex", graph, "-map", "0:v",
    "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "128k",
    "-shortest", out]);
}

/** Renders (or finds) one shot; returns the file. */
export async function shot(name: string, look: Partial<Look>,
  sound: Sound = null, fps: 24 | 30 | 60 = 30): Promise<string> {
  const key = crypto.createHash("sha1").update(JSON.stringify(
    [look, sound, name, fps, 2])).digest("hex").slice(0, 10);
  const out = path.join(CACHE, `${name}-${key}.mp4`);
  if (fs.existsSync(out)) return out;
  const work = path.join(CACHE, `work-${name}-${key}`);
  fs.rmSync(work, { recursive: true, force: true });
  const l = { ...LOOK, ...look };
  writeScene(path.join(work, "scene"), l);
  const r = await renderScene({ folder: path.join(work, "scene"),
    mode: "final", out: path.join(work, "out"), fps, samples: 1,
    workers: 3 });
  if (!r.ok) throw new Error(`scene refused: ${JSON.stringify(r.refusals)}`);
  const film = path.join(work, "out", "final.mp4");
  if (sound) await addSound(film, `${out}.tmp.mp4`, l.dur, sound);
  fs.renameSync(sound ? `${out}.tmp.mp4` : film, out);
  fs.rmSync(work, { recursive: true, force: true });
  return out;
}
