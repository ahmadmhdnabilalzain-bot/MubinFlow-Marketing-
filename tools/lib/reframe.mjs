// Reframe (blender-ecosystem plan, item 3): one master film to 9:16,
// 4:5 and 1:1 with the subject kept in frame. The subject is followed
// by OpenCV (tools/py/track_subject.py, run as a program, free and
// local); the crop path is planned and smoothed in reframe-path.mjs;
// ffmpeg cuts each crop and keeps three frames of it to look at.
// Nothing is sent anywhere and nothing costs. Run under node.
import { chain, END_709 } from './rec709.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { RATIOS, planAll } from './reframe-path.mjs';

const run = promisify(execFile);
const TRACKER = new URL('../py/track_subject.py', import.meta.url).pathname;
const BIG = { maxBuffer: 1 << 28, timeout: 300_000 };
export const DEFAULT_RATIOS = ['9:16', '4:5', '1:1'];

/** The reasons an order's `reframe` cannot be made; [] when it can. */
export function reframeRefusal(spec) {
  const ok = (v) => typeof v === 'number' && v >= 0 && v <= 1;
  if (!spec || typeof spec !== 'object' || Array.isArray(spec)) {
    return ['reframe is { subject, ratios }: the subject is "auto" or '
      + 'its box { x, y, w, h } on the first frame as shares (0 to 1)'];
  }
  const out = [];
  for (const k of Object.keys(spec)) {
    if (!['subject', 'ratios'].includes(k)) {
      out.push(`reframe has no key "${k}"; it has subject and ratios`);
    }
  }
  const s = spec.subject;
  const box = s && typeof s === 'object' && ['x', 'y', 'w', 'h']
    .every((k) => ok(s[k])) && s.w > 0 && s.h > 0 && s.x + s.w <= 1
    && s.y + s.h <= 1;
  if (s !== 'auto' && !box) {
    out.push('reframe.subject is "auto" or a box { x, y, w, h } of '
      + 'shares of the first frame, inside the frame');
  }
  const r = spec.ratios ?? DEFAULT_RATIOS;
  const bad = !Array.isArray(r) || !r.length || new Set(r).size !== r.length
    || r.some((x) => !RATIOS[x]);
  if (bad) {
    out.push(`reframe.ratios is some of ${Object.keys(RATIOS).join(', ')}`
      + ', each once');
  }
  return out;
}

/** OpenCV's boxes for the subject, or `{ error }` in words. */
export async function trackSubject(film, subject) {
  const a = subject === 'auto' ? ['--auto'] : ['--box', subject.x,
    subject.y, subject.w, subject.h];
  try {
    const { stdout } = await run(process.env.REFRAME_PYTHON ?? 'python3',
      [TRACKER, film, ...a.map(String)], BIG);
    return JSON.parse(stdout.trim().split('\n').at(-1));
  } catch (e) {
    const miss = /No module named 'cv2'/.test(String(e.stderr ?? e));
    return { error: miss ? 'OpenCV is not installed on this machine '
      + '(pip install opencv-python-headless); the subject cannot be '
      + 'followed, so nothing is reframed'
      : `the subject could not be followed: ${String(e.message)
        .slice(0, 300)}` };
  }
}

const slug = (ratio) => ratio.replace(':', 'x');
const ff = (args) => run('ffmpeg', ['-v', 'error', '-y', ...args], BIG);

/** Cuts one planned crop to a film and keeps three of its frames
 * (first, middle, last) side by side in one picture. */
async function cutRatio({ film, plan, fps, id, dir }) {
  const name = `${id}-${slug(plan.ratio)}`;
  const cmds = path.join(dir, `.${name}-crop.txt`);
  fs.writeFileSync(cmds, plan.path.map((p, i) => `${(i / fps).toFixed(6)} `
    + `crop x ${p.x}, crop y ${p.y};`).join('\n'));
  try {
    const { w, h } = plan.crop;
    const mp4 = path.join(dir, `${name}.mp4`);
    // the master's sound rides with every crop (a reel without it is
    // silent); a master with no sound gives a crop with none
    await ff(['-i', film, '-vf', chain(`sendcmd=f=${cmds},crop=${w}:${h}:0:0`,
      END_709),
      '-map', '0:v:0', '-map', '0:a:0?', '-c:a', 'aac', '-c:v',
      'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', mp4]);
    const n = plan.path.length;
    const pick = `eq(n\\,0)+eq(n\\,${Math.floor(n / 2)})+eq(n\\,${n - 1})`;
    await ff(['-i', mp4, '-vf', `select='${pick}',tile=3x1:padding=8:`
      + 'color=white', '-frames:v', '1', path.join(dir, `${name}-grab.png`)]);
    return { ratio: plan.ratio, file: `${name}.mp4`,
      grab: `${name}-grab.png`, crop: plan.crop, measures: plan.measures,
      path: plan.path.filter((_, i) => i % Math.round(fps / 2) === 0)
        .map((p, i) => ({ t: Number((i / 2).toFixed(1)), ...p })) };
  } finally { fs.rmSync(cmds, { force: true }); }
}

/** The reframe step of an order: { files, record } or { error }. */
export async function reframeFilm({ film, spec, id, dir }) {
  const ratios = spec.ratios ?? DEFAULT_RATIOS;
  const t = await trackSubject(film, spec.subject);
  if (t.error) return { error: t.error };
  const plan = planAll({ boxes: t.boxes, fps: t.fps, W: t.width,
    H: t.height, ratios });
  if (!plan.ok) return { error: `reframe refused: ${plan.reasons
    .join('; ')}` };
  try {
    const made = [];
    for (const p of plan.plans) {
      made.push(await cutRatio({ film, plan: p, fps: t.fps, id, dir }));
    }
    return { files: made.flatMap((m) => [m.file, m.grab]),
      record: { tracker: 'OpenCV TrackerMIL (Apache-2.0)',
        master: { width: t.width, height: t.height, fps: t.fps,
          frames: t.boxes.length }, crops: made, refused: plan.refused } };
  } catch (e) { return { error: String(e.message) }; }
}
