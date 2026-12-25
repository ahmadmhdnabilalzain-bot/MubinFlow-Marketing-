// A composition that names sounds by event and time. `soundEvents`
// is a list of { event, at } (seconds or a clip, see `tied`); each
// becomes a WAV from the made kit and a cue of the composition, placed
// so the sound's peak
// lands on the event. The composition schema stays as it is: the list
// is taken out and ordinary sources and cues put in its place.
// `soundPack` (calm, crisp, warm, bold) is the one place a film picks
// its sound style: it lets the events name meanings ("success").
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { EVENT_NAMES, isKitEvent, padFront, renderEvent,
  type KitEvent, type MadeEvent } from './kit';
import { MEANINGS, packNamed, type PackName } from './pack-sound';
import { SAMPLE_RATE } from './rng';
import { writeWav } from './wav';

export const MAX_SOUND_EVENTS = 64;

export interface Landing {
  id: string;
  event: string;
  /** The event's time, seconds. */
  atSeconds: number;
  /** Where the sound's designed peak was placed, seconds. */
  peakSeconds: number;
  file: string;
}

export interface Composed {
  composition: Record<string, unknown>;
  landings: Landing[];
  warnings: string[];
}

type Raw = Record<string, unknown>;
const isObj = (v: unknown): v is Raw =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

function check(e: unknown, i: number, seconds: number, pack?: PackName)
  : string | null {
  const w = `soundEvents[${i}]`;
  if (!isObj(e)) return `${w}: must be an object { event, at }`;
  const { event, at, gainDb, to, frames } = e;
  if (typeof event !== 'string' || !isKitEvent(event, pack)) {
    const names = pack === undefined ? EVENT_NAMES
      : [...new Set([...EVENT_NAMES, ...MEANINGS])];
    return `${w}: "${String(event)}" is not a sound of the kit `
      + `(${names.join(', ')}); the meanings need a soundPack`;
  }
  if (typeof at !== 'number' || !(at >= 0) || at >= seconds) {
    return `${w}: "at" must be a time inside the film, 0 to ${seconds} s`;
  }
  const num = (v: unknown) => v === undefined || typeof v === 'number';
  if (!num(gainDb) || !num(to) || !num(frames)) {
    return `${w}: gainDb, to and frames are numbers`;
  }
  if (typeof gainDb === 'number' && (gainDb > 12 || gainDb < -60)) {
    return `${w}: gainDb is between -60 and 12`;
  }
  return null;
}

function cueOf(m: MadeEvent, id: string, fps: number, frames: number,
  e: KitEvent) {
  const at = Math.min(frames - 1, Math.max(0, Math.floor(m.startFrame)));
  const bed = m.kind === 'bed';
  return { id, source: `s-${id}`, role: bed ? 'bed' : 'effect', at,
    ...(bed ? { to: Math.min(frames, Math.round((e.to ?? frames / fps)
      * fps)) } : {}),
    gainDb: m.gainDb, fadeInFrames: bed ? 15 : 0,
    fadeOutFrames: bed ? 30 : 0 };
}

/** `at` may name a clip: { clip, plus } is the clip's first frame plus
 * `plus` seconds, so a moved clip takes its own sound with it. */
function tied(e: unknown, i: number, clips: Map<string, number>,
  fps: number): { e: unknown; fault?: string } {
  if (!isObj(e) || !isObj(e.at)) return { e };
  const { clip, plus = 0 } = e.at;
  const from = typeof clip === 'string' ? clips.get(clip) : undefined;
  const w = `soundEvents[${i}]`;
  const odd = Object.keys(e.at).find((k) => k !== 'clip' && k !== 'plus');
  if (odd !== undefined) {
    return { e, fault: `${w}: "at" does not know "${odd}" (clip, plus)` };
  }
  if (from === undefined) {
    return { e, fault: `${w}: the film has no clip "${String(clip)}"` };
  }
  if (typeof plus !== 'number') {
    return { e, fault: `${w}: "plus" is a number of seconds` };
  }
  return { e: { ...e, at: from / fps + plus } };
}

function clipStarts(tracks: unknown): Map<string, number> {
  const out = new Map<string, number>();
  for (const t of Array.isArray(tracks) ? tracks : []) {
    for (const c of isObj(t) && Array.isArray(t.clips) ? t.clips : []) {
      if (isObj(c) && typeof c.id === 'string'
        && typeof c.from === 'number') out.set(c.id, c.from);
    }
  }
  return out;
}

/** Takes `soundEvents` out of a composition and adds their sources and
 * cues. WAV files are written into `dir`. Throws Error with the words
 * of the refusal when an event is wrong. */
export function composeSoundEvents(raw: Raw, dir: string): Composed {
  const list = raw.soundEvents;
  const { soundEvents: _gone, soundPack: chosen, ...rest } = raw;
  const pack = chosen === undefined ? undefined : packNamed(chosen).name;
  if (list === undefined) return { composition: rest, landings: [],
    warnings: [] };
  const canvas = isObj(rest.canvas) ? rest.canvas : {};
  const fps = Number(canvas.fps ?? 30);
  const frames = Number(canvas.frames ?? 0);
  if (!Array.isArray(list) || list.length > MAX_SOUND_EVENTS
    || !(fps > 0) || !(frames > 0)) {
    throw new Error('soundEvents must be a list of at most '
      + `${MAX_SOUND_EVENTS} events, in a composition with a canvas`);
  }
  const clips = clipStarts(rest.tracks);
  const placed = list.map((e, i) => tied(e, i, clips, fps));
  const bad = placed.map((p, i) => p.fault
    ?? check(p.e, i, frames / fps, pack))
    .filter((m): m is string => m !== null);
  if (bad.length > 0) throw new Error(bad.join('; '));
  fs.mkdirSync(dir, { recursive: true });
  const out = { sources: [] as unknown[], cues: [] as unknown[],
    landings: [] as Landing[], warnings: [] as string[] };
  (placed.map((p) => p.e) as KitEvent[]).forEach((e, i) => {
    const m = renderEvent(e, fps, frames / fps, pack) as MadeEvent;
    const id = `ev${i}-${m.name ?? (m.kind === 'riser' ? 'rise' : m.kind)}`;
    if (m.startFrame < 0) {
      out.warnings.push(`${e.event} at ${e.at} s would start before the `
        + 'film; moved to the first frame, so its peak lands late');
    }
    const start = Math.max(0, m.startFrame);
    const lead = m.kind === 'bed' ? 0
      : (start - Math.floor(start)) * (SAMPLE_RATE / fps);
    const file = path.join(dir, `${id}.wav`);
    writeWav(file, padFront(m.audio, lead));
    out.cues.push(cueOf({ ...m, startFrame: start }, id, fps, frames, e));
    out.sources.push({ id: `s-${id}`, kind: 'sound', path: file });
    out.landings.push({ id, event: e.event, atSeconds: e.at, file,
      peakSeconds: m.kind === 'bed' ? e.at
        : (m.peakFrame + (start - m.startFrame)) / fps });
  });
  const keep = (k: string) => Array.isArray(rest[k]) ? rest[k] as unknown[]
    : [];
  return { composition: { ...rest, sources: [...keep('sources'),
    ...out.sources], cues: [...keep('cues'), ...out.cues] },
  landings: out.landings, warnings: out.warnings };
}


/** For a composition read from a file: when it has `soundEvents`,
 * their sounds are written to `dir`, the caller's to clear, and the list is
 * replaced; otherwise the composition comes back as it was. */
export function expandSoundEvents(raw: unknown, dir?: string): unknown {
  if (!isObj(raw) || (raw.soundEvents === undefined
    && raw.soundPack === undefined)) return raw;
  const to = dir
    ?? fs.mkdtempSync(path.join(os.tmpdir(), 'studio-sound-'));
  fs.mkdirSync(to, { recursive: true });
  return composeSoundEvents(raw, to).composition;
}
