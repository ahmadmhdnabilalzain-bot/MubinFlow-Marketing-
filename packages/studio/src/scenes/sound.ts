// The sound a scene brings: audio.wav as a bed, and cues.json for
// sounds at times. Mixed and normalised by the existing audio.ts.
// Events named without a file wait for the sound engine (see
// sound-hook.ts) and are listed, not guessed.
import fs from 'node:fs';
import path from 'node:path';
import type { Cue } from '../schema';
import type { Prepared } from '../scene';
import type { SourceInfo } from '../node';
import { fault } from './fault';
import { cueSynth, type EventCue } from './sound-hook';

interface RawCue {
  id?: string;
  file?: string;
  event?: string;
  at?: number | undefined;
  to?: number | undefined;
  role?: 'bed' | 'effect' | undefined;
  gainDb?: number | undefined;
  fadeIn?: number | undefined;
  fadeOut?: number | undefined;
}

export interface SceneSound {
  prepared: Prepared | null;
  unsounded: string[];
}

function inside(root: string, rel: string): string {
  const p = path.resolve(root, rel);
  const real = fs.existsSync(p) ? fs.realpathSync(p) : p;
  const base = fs.realpathSync(root);
  if (!real.startsWith(base + path.sep) || !fs.existsSync(real)) {
    throw fault({ code: 'bad-sound', message: `sound file "${rel}" is `
      + 'not a file inside the scene folder' });
  }
  return real;
}

const frames = (s: number | undefined, fps: number): number =>
  Math.max(0, Math.round((s ?? 0) * fps));

function toCue(c: RawCue, i: number, fps: number): Cue {
  const id = c.id ?? `cue${i}`;
  const role = c.role ?? 'effect';
  return { id, source: `f-${id}`, role, at: frames(c.at, fps),
    ...(role === 'bed' && c.to !== undefined ? { to: frames(c.to, fps) }
      : {}), gainDb: c.gainDb ?? 0, fadeInFrames: frames(c.fadeIn, fps),
  fadeOutFrames: frames(c.fadeOut, fps) };
}

const NAME = /^[\w-]{1,40}$/;
const NUMBERS = ['at', 'to', 'gainDb', 'fadeIn', 'fadeOut'] as const;

/** An id names a sound file and a source, so it is a plain unique name;
 * `wav` and `page` are the scene's own two beds. */
function checkCues(cues: RawCue[]): void {
  const seen = new Set(['wav', 'page']);
  cues.forEach((c, i) => {
    if (!c || typeof c !== 'object') {
      throw new Error(`cue ${i} must be an object`);
    }
    const id = c.id ?? `cue${i}`;
    if (typeof id !== 'string' || !NAME.test(id) || seen.has(id)) {
      throw new Error(`cue ${i}: "id" must be a unique name of letters, `
        + 'digits, - or _ (not "wav" or "page")');
    }
    seen.add(id);
    const bad = NUMBERS.find((k) => c[k] !== undefined
      && !Number.isFinite(c[k]));
    if (bad) throw new Error(`cue ${i}: "${bad}" must be a number`);
  });
}

function readCues(root: string): RawCue[] {
  const f = path.join(root, 'cues.json');
  if (!fs.existsSync(f)) return [];
  try {
    const text = fs.readFileSync(inside(root, 'cues.json'), 'utf8');
    const j = JSON.parse(text) as { cues?: RawCue[] };
    if (!Array.isArray(j.cues)) throw new Error('"cues" must be a list');
    checkCues(j.cues);
    return j.cues;
  } catch (e) {
    throw fault({ code: 'bad-sound', message: `cues.json: ${
      e instanceof Error ? e.message : String(e)}` });
  }
}

function source(id: string, file: string): SourceInfo {
  return { id, kind: 'sound', path: file, width: 0, height: 0, fps: 0,
    count: 0, url: '', dir: '', ext: '' };
}

/** The files and cues of a scene, as the mixer of audio.ts reads them. */
export async function loadSound(
  root: string, fps: number, seconds: number, work: string,
  pageWav: string | null = null,
): Promise<SceneSound> {
  const raws = readCues(root);
  const wav = path.join(root, 'audio.wav');
  const files = raws.filter((c) => c.file);
  const events = raws.filter((c) => !c.file && c.event);
  const synth = cueSynth();
  const made = synth ? await synth(events.map((c, i): EventCue => ({
    id: c.id ?? `ev${i}`, event: c.event as string, at: c.at ?? 0,
    gainDb: c.gainDb ?? 0 })), seconds, work, fps) : [];
  const cues: Cue[] = [];
  const sources: Record<string, SourceInfo> = {};
  if (fs.existsSync(wav)) {
    cues.push(toCue({ id: 'wav', role: 'bed', at: 0 }, 0, fps));
    sources['f-wav'] = source('f-wav', inside(root, 'audio.wav'));
  }
  if (pageWav) {
    cues.push(toCue({ id: 'page', role: 'bed', at: 0 }, 0, fps));
    sources['f-page'] = source('f-page', pageWav);
  }
  files.forEach((c, i) => {
    const cue = toCue(c, i, fps);
    cues.push(cue);
    sources[cue.source] = source(cue.source, inside(root, c.file as string));
  });
  for (const m of made) {
    const ev = events.find((e, i) => (e.id ?? `ev${i}`) === m.id);
    cues.push(toCue({ id: m.id, at: m.startSeconds ?? ev?.at,
      gainDb: ev?.gainDb },
      cues.length, fps));
    sources[`f-${m.id}`] = source(`f-${m.id}`, m.file);
  }
  const sounded = new Set(made.map((m) => m.id));
  const unsounded = events.filter((c, i) => !sounded.has(c.id ?? `ev${i}`))
    .map((c) => `${c.event}@${c.at ?? 0}`);
  const composition = { canvas: { fps, frames: Math.round(seconds * fps) },
    cues } as unknown as Prepared['composition'];
  return { unsounded, prepared: cues.length === 0 ? null
    : { composition, sources, derived: {} } };
}
