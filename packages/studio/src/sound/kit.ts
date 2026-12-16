// The made kit: whoosh, tick, rise, hit and a soft bed, all
// synthesised by our own code (recipes.ts, signals.ts). An event is a
// name and a time in seconds; the sound is placed so that its designed
// peak lands on the event (a hit starts 1.5 frames ahead of it).
import { DEFAULT_LEVEL_DB, LENGTH_LIMITS, NOMINAL_PEAK_DB, peakFrame,
  renderCue, type CueType } from './cues';
import { clamp, dbToGain, peakOf } from './dsp';
import { isMeaning, renderMeaning, type Meaning, type PackName }
  from './pack-sound';
import { HIT_LEAD } from './place';
import { renderBed } from './signals';
import type { Stereo } from './wav';

/** The five kit sounds, then names that mean one of them. */
export const KIT = ['whoosh', 'tick', 'rise', 'hit', 'bed'] as const;
export type KitName = (typeof KIT)[number];

type Kind = CueType | 'bed';
const ALIASES: Record<string, Kind> = {
  whoosh: 'whoosh', tick: 'tick', rise: 'riser', riser: 'riser',
  hit: 'hit', bed: 'bed', pop: 'pop', sub: 'sub', click: 'click',
  join: 'whoosh', reveal: 'riser', badge: 'pop', tap: 'click',
  logo: 'sub',
};
export const EVENT_NAMES = Object.keys(ALIASES);

/** Frames each sound lasts when an event does not say. */
const DEFAULT_FRAMES: Record<CueType, number> = { whoosh: 18, hit: 18,
  tick: 5, pop: 8, riser: 36, sub: 45, click: 4 };
/** The bed sits well under everything else. */
export const BED_LEVEL_DB = -24;

export interface KitEvent {
  /** One of EVENT_NAMES. */
  event: string;
  /** Seconds from the start of the film: the picture's moment. */
  at: number;
  /** Bed only: seconds where it ends (default the end of the film). */
  to?: number | undefined;
  frames?: number | undefined;
  gainDb?: number | undefined;
  seed?: number | undefined;
}

export interface MadeEvent {
  kind: Kind | 'meaning';
  /** The meaning asked for, when `kind` is 'meaning'. */
  name?: string;
  audio: Stereo;
  /** First frame of the sound; may be fractional and negative. */
  startFrame: number;
  /** The frame its designed peak lands on. */
  peakFrame: number;
  /** Level to mix at, in dB, with the event's own gain added. */
  gainDb: number;
}

export const kindOf = (name: string): Kind | undefined => ALIASES[name];

/** True when the kit can make the name: with a pack, every meaning
 * too. The old names keep their old sounds in every case. */
export const isKitEvent = (name: string, pack?: PackName): boolean =>
  kindOf(name) !== undefined || (pack !== undefined && isMeaning(name));

function peakNormal(s: Stereo): Stereo {
  const g = dbToGain(NOMINAL_PEAK_DB)
    / Math.max(peakOf(s.left), peakOf(s.right), 1e-9);
  return { sampleRate: s.sampleRate, left: s.left.map((v) => v * g),
    right: s.right.map((v) => v * g) };
}

function made(e: KitEvent, fps: number, seconds: number): MadeEvent {
  const kind = kindOf(e.event) as Kind;
  const gain = Math.min(0, e.gainDb ?? 0);
  if (kind === 'bed') {
    const end = Math.min(seconds, e.to ?? seconds);
    const audio = peakNormal(renderBed({ mood: 'calm', bpm: 90,
      seconds: Math.max(0.5, end - e.at), seed: e.seed ?? 1 }));
    return { kind, audio, startFrame: e.at * fps, peakFrame: e.at * fps,
      gainDb: BED_LEVEL_DB + gain };
  }
  const [lo, hi] = LENGTH_LIMITS[kind];
  const frames = Math.round(clamp(e.frames ?? DEFAULT_FRAMES[kind], lo, hi));
  const audio = renderCue({ type: kind, frames, fps, seed: e.seed ?? 1,
    width: kind === 'whoosh' || kind === 'riser' ? 0.6 : 0.2 });
  const lead = kind === 'hit' ? HIT_LEAD.default : 0;
  const peak = e.at * fps - lead;
  return { kind, audio, peakFrame: peak,
    startFrame: peak - peakFrame(kind, frames),
    gainDb: DEFAULT_LEVEL_DB[kind] + gain };
}

/** A meaning in the pack, landing its moment on the event. */
function madeMeaning(e: KitEvent, fps: number, pack: PackName): MadeEvent {
  const r = renderMeaning(e.event as Meaning, pack, e.seed ?? 1);
  const peak = e.at * fps;
  return { kind: 'meaning', name: e.event, audio: r.audio, peakFrame: peak,
    startFrame: peak - r.labels.syncAt * fps,
    gainDb: -r.labels.underVoiceDb + Math.min(0, e.gainDb ?? 0) };
}

/** Renders the sound for one event; null for a name not in the kit.
 * With a pack, a meaning is made in that pack; every other name is
 * the same as without one. */
export function renderEvent(e: KitEvent, fps: number, seconds: number,
  pack?: PackName): MadeEvent | null {
  if (pack !== undefined && isMeaning(e.event)) {
    return madeMeaning(e, fps, pack);
  }
  return kindOf(e.event) === undefined ? null : made(e, fps, seconds);
}

/** The audio with `lead` samples of silence in front: places a sound
 * to the sample inside a file that starts on a whole frame. */
export function padFront(s: Stereo, lead: number): Stereo {
  const n = Math.max(0, Math.round(lead));
  const out = (c: Float32Array) => {
    const o = new Float32Array(n + c.length);
    o.set(c, n);
    return o;
  };
  return { sampleRate: s.sampleRate, left: out(s.left), right: out(s.right) };
}
