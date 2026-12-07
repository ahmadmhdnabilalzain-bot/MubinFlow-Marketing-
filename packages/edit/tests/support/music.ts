// Made-up music for the beat tests: a kick every beat and a click
// on the off-beat, at a tempo and a first-beat offset.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { ffmpeg } from "../../src/ff";

export async function music(bpm: number, first: number, secs: number):
Promise<string> {
  const out = path.join(os.tmpdir(), `edit-music-${bpm}-${first}-${secs}.wav`);
  if (fs.existsSync(out)) return out;
  const p = 60 / bpm;
  const e = `aeval='0.8*sin(2*PI*(60+90*exp(-30*mod(t-${first},${p})))`
    + `*mod(t-${first},${p}))*exp(-9*mod(t-${first},${p}))*gte(t,${first})'`
    + `:c=mono:s=48000:d=${secs}`;
  await ffmpeg(["-f", "lavfi", "-i", e.replace("aeval=", "aevalsrc="),
    out]);
  return out;
}
