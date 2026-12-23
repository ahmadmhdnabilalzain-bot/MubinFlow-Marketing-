// Watching a recording: Gemini Flash writes what moves and how (the one
// Google text call a video may make, LEDGER 4or), and frames are saved
// every half second and at each cut for a look at full size.
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { GEMINI_V1BETA, geminiFetch } from '../gemini-door.mjs';
import { MOTION_ROLE } from '../gemini-role.mjs';
import { withUsage } from '../usage.mjs';
import { home } from './client.mjs';

export const MODEL = 'gemini-3.8-flash';
export const PART_S = 60;
/** Frames a second Gemini reads: its price follows this number. At 8, a
 * minute of recording cost about USD 0.20 (23 December). */
export const LOOK_FPS = 4;

export const PROMPT = 'This is a screen recording of a person visiting a '
  + 'website. Describe it for a web designer who cannot see or hear it, '
  + 'in English, as a timed list (mm:ss to mm:ss). For every stretch say: '
  + 'what moves (name it), from where to where, how fast, with what easing; '
  + 'what the camera does; transitions; how light and colour change; what '
  + 'follows the pointer or reacts to it; every sound heard and what it '
  + 'belongs to; words on screen and how they enter and leave. Report only '
  + 'what is visible or audible; say "unclear" rather than guess. Give no '
  + 'judgement. Never write Arabic letters: say "Arabic text".';

/** Small parts a request can carry (720 lines, 1 Mbit/s at most). */
export function cutParts(file, dir) {
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', file, '-vf',
    'fps=15,scale=-2:720', '-c:v', 'libx264', '-preset', 'veryfast',
    '-crf', '28',
    '-maxrate', '1M', '-bufsize', '2M', '-c:a', 'aac', '-b:a', '64k',
    '-force_key_frames', `expr:gte(t,n_forced*${PART_S})`, '-f', 'segment',
    '-segment_time', String(PART_S), '-reset_timestamps', '1',
    path.join(dir, 'part-%03d.mp4')]);
  return fs.readdirSync(dir).filter((f) => /^part-\d+\.mp4$/.test(f))
    .sort().map((f) => path.join(dir, f));
}

/** Frames every half second (half-0001 is at 0 s) and at each cut. */
export function frames(file, dir) {
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', file, '-vf', 'fps=2',
    '-q:v', '3', path.join(dir, 'half-%04d.jpg')]);
  const r = spawnSync('ffmpeg', ['-v', 'info', '-y', '-i', file, '-vf',
    "select='gt(scene,0.3)',showinfo", '-fps_mode', 'vfr', '-q:v', '3',
    path.join(dir, 'cut-%03d.jpg')], { encoding: 'utf8', maxBuffer: 1e8 });
  return [...(r.stderr ?? '').matchAll(/pts_time:([\d.]+)/g)]
    .map((m) => Number(m[1]));
}

export async function ask(part, usage, fetchFn = geminiFetch) {
  const body = JSON.stringify({ contents: [{ role: 'user', parts: [
    { inline_data: { mime_type: 'video/mp4',
      data: fs.readFileSync(part).toString('base64') },
    video_metadata: { fps: LOOK_FPS } }, { text: PROMPT }] }],
  generationConfig: { maxOutputTokens: 16384,
    thinkingConfig: { thinkingLevel: 'low' } } });
  return withUsage(usage, async () => {
    const res = await fetchFn(`${GEMINI_V1BETA}/models/${MODEL}`
      + ':generateContent', { method: 'POST', headers: {
      'content-type': 'application/json',
      'user-agent': 'mubinflow-site-visit' }, body });
    const raw = await res.text();
    if (!res.ok) throw new Error(`gemini ${res.status}: ${raw.slice(0, 200)}`);
    const c = JSON.parse(raw).candidates?.[0];
    const text = (c?.content?.parts ?? []).map((p) => p.text ?? '').join('');
    if (c?.finishReason !== 'STOP' || !text.trim()) {
      throw new Error(`gemini gave no whole account `
        + `(${c?.finishReason ?? 'refused'}): nothing is filed`);
    }
    return text;
  });
}

const stamp = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:`
  + String(s % 60).padStart(2, '0');

/** Writes `<name>-watch/account.md`, frames beside it. */
export async function watch(file, { asker = ask } = {}) {
  const dir = `${file.replace(/\.mp4$/, '')}-watch`;
  fs.mkdirSync(dir, { recursive: true });
  // nothing of an earlier run may be taken for this one
  for (const f of fs.readdirSync(dir)) {
    if (/^(part|half|cut)-\d+\.(mp4|jpg)$|^account\.md$/.test(f)) {
      fs.rmSync(path.join(dir, f));
    }
  }
  const cuts = frames(file, dir);
  const parts = cutParts(file, dir);
  const usage = { job: 'INT-site-visit', step: 'watch', role: MOTION_ROLE,
    service: 'website',
    root: process.env.MF_JOBS_ROOT ?? path.join(home(), 'jobs') };
  const out = [`cuts at (s): ${cuts.join(', ') || 'none'}`];
  for (const [i, part] of parts.entries()) {
    out.push(`\n## From ${stamp(i * PART_S)} (times below start at 00:00)\n`,
      await asker(part, usage));
    fs.rmSync(part);
  }
  const account = path.join(dir, 'account.md');
  fs.writeFileSync(account, out.join('\n'));
  return { account, frames: dir, cuts: cuts.length, parts: parts.length };
}
