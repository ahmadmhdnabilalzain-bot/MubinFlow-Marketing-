// A scene job: folder in, stills or a film out, with measures and the
// refusals a writer can act on. Scene faults come back in the result;
// only a broken machine (no Chromium, no ffmpeg) throws.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { mixAudio } from '../audio';
import { measureLoudness, probe, run } from '../media';
import { captureFrames } from './capture';
import { checkInk, checkPure } from './checks';
import { lookAtScene } from './look';
import { ChunkEncoder, contactSheet } from './encode';
import { SceneFault } from './fault';
import { scanJumps } from './jumps';
import { checkFolder, checkSpec, limitsOf } from './limits';
import { inkTimes, planFor, scaleFor, stillTimes, type Plan } from './plan';
import { openSession, type Session } from './session';
import { pageAudio } from './page-audio';
import { loadSound } from './sound';
import type { SceneMeasures, SceneOptions, SceneRefusal, SceneResult }
  from './types';

const empty = (mode: SceneOptions['mode']): SceneResult => ({ ok: false,
  mode, files: [], measures: null, refusals: [], blocked: [],
  warnings: [], unsounded: [] });

const rel = (out: string, f: string): string => path.relative(out, f);

async function checks(s: Session, o: SceneOptions): Promise<void> {
  const d = s.video.duration;
  const p = s.pages[0] as Session['pages'][number];
  await checkPure(s, p, d * 0.37, d * 0.81);
  await checkPure(s, p, d * 0.71, d * 0.12);
  const times = o.mode === 'stills' ? stillTimes(o, s.video) : [];
  const cut = await checkInk(s, p, inkTimes(s.video, times));
  if (cut.length) throw new SceneFault({ ...(cut[0] as SceneRefusal),
    message: cut.map((c) => c.message).join('; ') });
}

async function stills(
  s: Session, o: SceneOptions, out: string,
): Promise<string[]> {
  const dir = path.join(out, 'stills');
  fs.mkdirSync(dir, { recursive: true });
  const times = stillTimes(o, s.video);
  const files: string[] = [];
  for (const t of times) {
    const f = path.join(dir, `t-${t.toFixed(3).padStart(7, '0')}.png`);
    fs.writeFileSync(f, await s.shot(s.pages[0] as Session['pages'][0], t));
    files.push(f);
  }
  const sheet = path.join(out, 'contact.jpg');
  await contactSheet(files, sheet, files.length > 4 ? 3 : 2, 640);
  return [...files, sheet].map((f) => rel(out, f));
}

async function film(
  s: Session, plan: Plan, out: string, work: string, name: string,
): Promise<string> {
  const enc = new ChunkEncoder(plan.encode, work);
  const step = s.pages.length * 2;
  const file = path.join(out, `${name}.mp4`);
  try {
    for (let f = 0; f < plan.frames; f += step) {
      const batch = Array.from({ length: Math.min(step, plan.frames - f) },
        (_, i) => f + i);
      for (const png of await captureFrames(s, batch, plan.capture)) {
        await enc.push(png);
      }
    }
    await enc.finish(file);
  } catch (e) {
    await enc.abort();
    throw e;
  }
  return file;
}

async function addSound(
  s: Session, file: string, o: SceneOptions, plan: Plan, work: string,
  limitMs: number,
): Promise<{ loud: SceneMeasures['loudness']; unsounded: string[] }> {
  const seconds = s.video.duration;
  const pageWav = path.join(work, 'page-audio.wav');
  const made = await pageAudio(s.pages[0] as Session['pages'][0], seconds,
    pageWav, limitMs);
  const snd = await loadSound(o.folder, plan.fps, seconds, work,
    made ? pageWav : null);
  if (!snd.prepared) return { loud: null, unsounded: snd.unsounded };
  const wav = path.join(work, 'mix.wav');
  if (!(await mixAudio(snd.prepared, wav))) {
    return { loud: null, unsounded: snd.unsounded };
  }
  const silent = `${file}.silent.mp4`;
  fs.renameSync(file, silent);
  await run('ffmpeg', ['-v', 'error', '-y', '-i', silent, '-i', wav, '-c:v',
    'copy', '-af', 'apad', '-c:a', 'aac', '-b:a', '192k', '-t',
    String(plan.frames / plan.fps), file]);
  fs.rmSync(silent);
  return { loud: await measureLoudness(file), unsounded: snd.unsounded };
}

interface Done {
  files: string[];
  measures: SceneMeasures;
  unsounded: string[];
}

interface Clock {
  start: number;
  check: number;
  /** Time the page's own soundtrack may take to render. */
  audioMs: number;
}

const timings = (c: Clock, cap: number, enc: number, n: number) => ({
  check: c.check, capture: cap, encode: enc,
  total: (Date.now() - c.start) / 1000, perFrame: cap / Math.max(1, n) });

const sizeOf = (s: Session, plan: Plan) => ({
  width: Math.round(s.video.w * plan.scale),
  height: Math.round(s.video.h * plan.scale) });

async function produceStills(
  s: Session, o: SceneOptions, plan: Plan, out: string, c: Clock,
): Promise<Done> {
  const t1 = Date.now();
  const files = await stills(s, o, out);
  const n = stillTimes(o, s.video).length;
  return { files, unsounded: [], measures: { frames: n, ...sizeOf(s, plan),
    fps: null, seconds: s.video.duration, bytes: null, jumps: null,
    loudness: null, timings: timings(c, (Date.now() - t1) / 1000, 0, n) } };
}

async function produceFilm(
  s: Session, o: SceneOptions, plan: Plan, out: string, work: string,
  c: Clock,
): Promise<Done> {
  const t1 = Date.now();
  const file = await film(s, plan, out, work,
    o.mode === 'draft' ? 'draft' : 'final');
  const t2 = Date.now();
  const sound = await addSound(s, file, o, plan, work, c.audioMs);
  const info = await probe(file);
  const jumps = await scanJumps(file, plan.fps);
  return { files: [rel(out, file)], unsounded: sound.unsounded,
    measures: { frames: info.frames, width: info.width,
      height: info.height, fps: info.fps, seconds: s.video.duration,
      bytes: fs.statSync(file).size, jumps, loudness: sound.loud,
      timings: timings(c, (t2 - t1) / 1000, (Date.now() - t2) / 1000,
        plan.frames) } };
}

export async function renderScene(o: SceneOptions): Promise<SceneResult> {
  const res = empty(o.mode);
  const start = Date.now();
  const limits = limitsOf(o.limits);
  const out = path.resolve(o.out);
  const folder = path.resolve(o.folder);
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'scene-'));
  fs.mkdirSync(out, { recursive: true });
  let s: Session | null = null;
  try {
    res.refusals.push(...checkFolder(folder, limits),
      ...lookAtScene(folder));
    if (res.refusals.length) return res;
    s = await openSession({ folder, scale: scaleFor(o.mode),
      workers: o.workers ?? 3, limits });
    const plan = planFor({ ...o, folder }, s.video, start + limits.jobMs);
    res.refusals.push(...checkSpec(s.video, plan.fps, limits));
    if (res.refusals.length) return res;
    await checks(s, o);
    const c = { start, check: (Date.now() - start) / 1000,
      audioMs: limits.seekMs * 8 };
    const given = { ...o, folder };
    const done = o.mode === 'stills'
      ? await produceStills(s, given, plan, out, c)
      : await produceFilm(s, given, plan, out, work, c);
    res.files = done.files;
    res.measures = done.measures;
    res.unsounded = done.unsounded;
    res.warnings.push(...warn(s));
  } catch (e) {
    if (e instanceof SceneFault) res.refusals.push(e.refusal);
    else if (e instanceof Error && e.message === 'job-time') {
      res.refusals.push({ code: 'limit-job', message: 'the job passed its '
        + `time limit of ${limits.jobMs / 1000} s` });
    } else throw e;
  } finally {
    res.blocked = s?.guard.blocked ?? res.blocked;
    await s?.close();
    fs.rmSync(work, { recursive: true, force: true });
  }
  return seal(res, out);
}

function warn(s: Session): string[] {
  const w: string[] = [];
  if (s.paused > 0) {
    w.push(`${s.paused} Web Animations were running after seek and were `
      + 'paused; drive them from seek instead');
  }
  return w;
}

/** A scene that asked for something outside its folder is refused. */
function seal(res: SceneResult, out: string): SceneResult {
  if (res.blocked.length && !res.refusals.some((r) => r.code
    === 'blocked-request')) {
    res.refusals.push({ code: 'blocked-request', message: `${
      res.blocked.length} request(s) were refused: ${res.blocked.map((b) =>
      `${b.url} (${b.reason})`).join('; ')}` });
  }
  res.ok = res.refusals.length === 0;
  if (!res.ok) {
    for (const f of res.files) fs.rmSync(path.join(out, f), { force: true });
    res.files = [];
    res.measures = null;
  }
  return res;
}
