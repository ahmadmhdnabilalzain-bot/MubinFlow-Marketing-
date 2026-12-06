// Placement: events of the composition in, cues with their frames out.
// Pure data in, pure data out. Frames may be fractional.
import { DEFAULT_LEVEL_DB, LENGTH_LIMITS, peakFrame, type CueType }
  from './cues';
import { clamp } from './dsp';

export type SoundEvent =
  | { kind: 'join'; from: number; to: number }
  | { kind: 'hit'; at: number; lead?: number }
  | { kind: 'counter'; from: number; to: number; ticks: number }
  | { kind: 'reveal'; at: number; frames?: number }
  | { kind: 'badge'; at: number }
  | { kind: 'tap'; at: number }
  | { kind: 'logo'; at: number; frames?: number };

export interface PlacedCue {
  type: CueType;
  /** First frame of the cue (fractional; 0 or more). */
  frame: number;
  frames: number;
  seed: number;
  /** Level under the voice in dB. */
  levelDb: number;
  width: number;
  /** The frame its designed peak lands on. */
  peak: number;
}

export interface Placement {
  cues: PlacedCue[];
  warnings: string[];
}

/** Frames a hit starts ahead of the picture: 1 to 2 (specification). */
export const HIT_LEAD = { min: 1, max: 2, default: 1.5 };
/** At most one accent per 3 seconds (video-editing pack, mixing). */
export const ACCENT_GAP_SECONDS = 3;
const ACCENTS: CueType[] = ['whoosh', 'hit', 'pop', 'sub'];

function make(type: CueType, peak: number, frames: number, seed: number,
  width = 0): PlacedCue {
  const [lo, hi] = LENGTH_LIMITS[type];
  const n = Math.round(clamp(frames, lo, hi));
  return { type, frame: peak - peakFrame(type, n), frames: n,
    seed, levelDb: DEFAULT_LEVEL_DB[type], width, peak };
}

function fromEvent(e: SoundEvent, seed: number): PlacedCue[] {
  switch (e.kind) {
    case 'join': {
      const mid = (e.from + e.to) / 2;
      return [make('whoosh', mid, (e.to - e.from) * 1.5, seed, 0.7)];
    }
    case 'hit': {
      const lead = clamp(e.lead ?? HIT_LEAD.default, HIT_LEAD.min,
        HIT_LEAD.max);
      return [make('hit', e.at - lead, 18, seed, 0.3)];
    }
    case 'counter': {
      const n = Math.max(1, Math.floor(e.ticks));
      return Array.from({ length: n }, (_, i) => make('tick',
        n === 1 ? e.from : e.from + ((e.to - e.from) * i) / (n - 1),
        5, seed + i));
    }
    case 'reveal': return [make('riser', e.at, e.frames ?? 36, seed, 0.5)];
    case 'badge': return [make('pop', e.at, 8, seed, 0.2)];
    case 'tap': return [make('click', e.at, 4, seed)];
    case 'logo': return [make('sub', e.at + (e.frames ?? 45) / 2,
      e.frames ?? 45, seed, 0.4)];
  }
}

function accentWarnings(cues: PlacedCue[], fps: number): string[] {
  const acc = cues.filter((c) => ACCENTS.includes(c.type))
    .sort((a, b) => a.peak - b.peak);
  const out: string[] = [];
  for (let i = 1; i < acc.length; i++) {
    const a = acc[i - 1] as PlacedCue;
    const b = acc[i] as PlacedCue;
    if ((b.peak - a.peak) / fps < ACCENT_GAP_SECONDS) {
      out.push(`${a.type} at frame ${a.peak.toFixed(1)} and ${b.type} at `
        + `frame ${b.peak.toFixed(1)} are under ${ACCENT_GAP_SECONDS} `
        + 'seconds apart');
    }
  }
  return out;
}

/** Cues for a list of events, sorted by start frame. */
export function placeCues(events: SoundEvent[], fps: number, seed = 1)
  : Placement {
  const warnings: string[] = [];
  const cues = events.flatMap((e, i) => fromEvent(e, seed + i * 101));
  for (const c of cues) {
    if (c.frame < 0) {
      warnings.push(`${c.type} for frame ${c.peak.toFixed(1)} would start`
        + ` before frame 0; moved to frame 0`);
      c.frame = 0;
    }
  }
  cues.sort((a, b) => a.frame - b.frame);
  return { cues, warnings: [...warnings, ...accentWarnings(cues, fps)] };
}
