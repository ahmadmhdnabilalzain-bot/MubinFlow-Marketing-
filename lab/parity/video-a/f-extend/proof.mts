// f-extend proof (free): a film whose second shot extends the first,
// made through the order's film maker. The `shot` door is a fake that
// writes real ffmpeg lavfi clips (no model call, no fal call); the join,
// the length and the last frame are the real ones. Two cases: the
// extension holds its source (it is as long as both), and it does not.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { makeGenFilm } from '../../../../tools/lib/social-genfilm.mjs';
import { fakePorts } from '../../../../tools/lib/genfilm-fakes.mjs';
import { standInPng } from '../../../../tools/lib/social-pictures.mjs';
import { joinShots, withSound, planShotOp }
  from '../../../../tools/lib/social-genfilm-ports.mjs';
import * as mg from '../../../../packages/media-gen/src/index.ts';
import * as vt from '../../../../packages/video-tools/src/index.ts';

const FILM = { shots: [{ scene: 'A tray of loaves slides onto the marble '
  + 'in window light', seconds: 5 }, { scene: 'The tray settles and steam '
  + 'rises', seconds: 4, extends: true }] };
const ff = (args: string[]) => {
  const r = spawnSync('ffmpeg', ['-y', '-v', 'error', ...args],
    { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
};
const clip = (colour: string, secs: number) => {
  const f = path.join(os.tmpdir(), `lav-${colour}-${secs}-${Math.random()
    .toString(36).slice(2)}.mp4`);
  ff(['-f', 'lavfi', '-i', `color=c=${colour}:s=540x960:d=${secs}:r=30`,
    '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-t', String(secs),
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', f]);
  return fs.readFileSync(f);
};
const dur = (f: string) => Number(spawnSync('ffprobe', ['-v', 'error',
  '-show_entries', 'format=duration', '-of', 'csv=p=0', f],
{ encoding: 'utf8' }).stdout.trim());
const probe = (f: string) => ({ lengthMs: Math.round(dur(f) * 1000),
  frames: 0, width: 1080, height: 1920 });

async function scenario(name: string, holds: boolean) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fext-'));
  const log: any[] = [];
  const d = { ...fakePorts(log),
    shot: async (a: any) => {
      log.push({ name: 'shot', arg: { ...a, source: a.source
        ? `${a.source.length} bytes of film` : undefined,
      start: a.start ? 'a frame' : undefined } });
      const op: any = a.fn === 'extend-video' ? planShotOp(mg, { notes: [],
        sections: [] }, a) : undefined;
      if (op?.ok === false) throw new Error(op.message);
      if (op) console.log(`  planned ${op.endpoint}: uploads ${op.uploads
        .map((u: any) => u.field).join(', ')}; ${a.sourceSeconds} s source`
        + ` + ${a.seconds} s new = ${op.cost} millionths of a dollar`);
      const secs = a.fn === 'extend-video' && holds
        ? a.sourceSeconds + a.seconds : a.seconds;
      return { bytes: clip(a.fn === 'extend-video' ? 'blue' : 'red', secs),
        costUsd: 0 };
    },
    seconds: async (f: string) => dur(f),
    lastFrame: (f: string, out: string) => vt.lastFrame(f, out),
    join: async (files: string[], out: string) => {
      console.log(`  joined: ${files.map((x) => path.basename(x))
        .join(' + ')}`);
      joinShots(files.map(withSound), out);
    },
    probe: async (f: string) => probe(f) };
  console.log(`\n=== ${name} ===`);
  const r: any = await makeGenFilm({ w: { film: FILM },
    plate: standInPng(), id: 'p1', dir, d });
  if (r.error) throw new Error(r.error);
  for (const s of r.shots) console.log(`  ${s.id} fn=${s.fn} start=${
    s.start} extends=${s.extends ?? false} holdsSource=${
    s.holdsSource ?? 'n/a'}`);
  console.log(`  film: ${dur(path.join(dir, 'p1.mp4')).toFixed(2)} s `
    + `measured by ffprobe (asked ${FILM.shots[0]!.seconds
      + FILM.shots[1]!.seconds} s; the cap is 14 s)`);
  console.log(`  extension record: ${JSON.stringify(r.extension)}`);
}

await scenario('the extension holds its source (as long as both)', true);
await scenario('the extension is the new seconds only', false);
console.log('\nfal calls made: 0');
