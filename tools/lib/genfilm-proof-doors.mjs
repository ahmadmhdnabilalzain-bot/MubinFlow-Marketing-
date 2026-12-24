// Free doors for the proofs of the generated film (parity f-takes,
// f-finish, f-record): fake fal doors that hand back real small clips
// made by ffmpeg's lavfi sources, and real local ffmpeg/ffprobe for the
// join, the last frame and the probe. Nothing is sent to any service.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { joinShots, withSound } from './social-genfilm-ports.mjs';
import { standInPng } from './social-pictures.mjs';

export const tmpdir = (p = 'gfp-') => fs.mkdtempSync(path.join(os.tmpdir(),
  p));
export const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { encoding: 'utf8' });
  if (r.status !== 0) {
    throw new Error(`${cmd}: ${r.error?.message ?? r.stderr.slice(0, 300)}`);
  }
  return r.stdout;
};

/** A real clip: `source` is a lavfi video source, `tone` a sine pitch
 * (0: none), `vol` its level. Returns the mp4's bytes. */
export function clip({ secs, source = 'testsrc2', tone = 440, vol = 0.3,
  filter = '', size = '540x960', rate = 30 }) {
  const work = tmpdir('clip-');
  const out = path.join(work, 'c.mp4');
  const v = ['-f', 'lavfi', '-i', `${source}=duration=${secs}:size=`
    + `${size}:rate=${rate}`];
  const a = tone ? ['-f', 'lavfi', '-i', `sine=frequency=${tone}:`
    + `duration=${secs}`, '-af', `volume=${vol}`] : [];
  run('ffmpeg', ['-y', '-v', 'error', ...v, ...a,
    ...(filter ? ['-vf', filter] : []), '-pix_fmt', 'yuv420p', '-c:v',
    'libx264', ...(tone ? ['-c:a', 'aac'] : []), '-shortest', out]);
  const bytes = fs.readFileSync(out);
  fs.rmSync(work, { recursive: true, force: true });
  return bytes;
}

/** A real audio file (mp3): a sine tone of `secs` seconds. */
export function tone(secs, hz = 220) {
  const work = tmpdir('tone-');
  const out = path.join(work, 't.mp3');
  run('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i', `sine=`
    + `frequency=${hz}:duration=${secs}`, out]);
  const bytes = fs.readFileSync(out);
  fs.rmSync(work, { recursive: true, force: true });
  return bytes;
}

export const probeOf = (file) => {
  const j = JSON.parse(run('ffprobe', ['-v', 'error', '-count_frames',
    '-select_streams', 'v:0', '-show_entries', 'stream=width,height,'
    + 'nb_read_frames:format=duration', '-of', 'json', file]));
  return { lengthMs: Math.round(Number(j.format.duration) * 1000),
    width: j.streams[0].width, height: j.streams[0].height,
    frames: Number(j.streams[0].nb_read_frames) };
};
const seconds = (f) => Number(run('ffprobe', ['-v', 'error',
  '-show_entries', 'format=duration', '-of', 'csv=p=0', f]));

/** Fake doors with real local files. `shot(a, n)` returns the clip of
 * the n-th shot call (default: a clip of the seconds asked). */
export function proofPorts(log, { shot, voiceSeconds = 3.2, face,
  cap = 6 } = {}) {
  let n = 0;
  const note = (name, arg) => log.push({ name, arg });
  return { log,
    // fake doors: the prepared gate has its own tests
    prepared: () => [],
    castVoice: async () => ({ voiceId: 'v-en-1', name: 'Test Voice',
      reason: 'fits the character' }),
    compareBar: async (_f, aspects) => ({ aspects: Object.fromEntries(
      aspects.map((x) => [x.id, { pass: true, seen: 'fake door' }])) }),
    // the order's spend cap and what it has spent (not a logged call)
    budget: async () => ({ capUsd: cap, spentUsd: 0 }),
    animatic: async (shots, out) => { note('animatic'); fs.writeFileSync(
      out, 'animatic'); return { seconds: shots.length }; },
    portrait: async () => { note('portrait'); return { bytes:
      Buffer.concat([standInPng(), Buffer.from([7])]), costUsd: 0 }; },
    faces: async () => 1,
    speech: async () => { note('speech'); return { bytes: tone(
      voiceSeconds), costUsd: 0 }; },
    seconds: async () => voiceSeconds,
    shot: async (a) => { n += 1; note('shot', { fn: a.fn, prompt:
      a.prompt, seconds: a.seconds });
    return { bytes: shot ? shot(a, n) : clip({ secs: a.seconds }),
      costUsd: a.seconds * 0.05 }; },
    lastFrame: async (f, out) => { run('ffmpeg', ['-y', '-v', 'error',
      '-sseof', '-0.2', '-i', f, '-frames:v', '1', out]); },
    join: async (files, out, shape) => { note('join', { n: files.length });
      joinShots(files.map(withSound), out, shape); },
    probe: async (f) => probeOf(f),
    sync: async () => ({ verdict: 'pass', reason: 'fake door' }),
    face: async () => face ? face(n) : { verdict: 'pass', shots: [] },
    seconds_of: seconds };
}
