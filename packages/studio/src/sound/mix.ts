// The mix as an FFmpeg filter graph: music under the voice ducked by a
// stated depth, a low cut on the music under the voice, effects
// beneath the voice, fades. Loudness target and true-peak ceiling are
// those of `src/audio.ts` (TARGET_LUFS, TARGET_TRUE_PEAK), set by the
// video-editing pack (loudness-standards.md); not restated here.
import { TARGET_LUFS, TARGET_TRUE_PEAK } from '../audio';
import { clamp } from './dsp';

export interface Window { from: number; to: number }

export interface MixSpec {
  fps: number;
  frames: number;
  /** Frames where speech is present, from the transcript or the take. */
  speech: Window[];
  /** Short-term loudness of each stem in LUFS (pack input 12). */
  stems: { voice: number; music: number; fx?: number };
  duckDb?: number;       // 6 to 12
  attackFrames?: number; // 3 to 6
  releaseFrames?: number; // 12 to 24
  lowCutHz?: number;     // 100 to 200, music under the voice only
  bedGapDb?: number;     // unducked music below the voice
  fxGapDb?: number;      // effects below the voice
  fadeInFrames?: number;
  fadeOutFrames?: number; // 15 to 45
}

export const LIMITS = {
  duckDb: [6, 12], attackFrames: [3, 6], releaseFrames: [12, 24],
  lowCutHz: [100, 200], fadeOutFrames: [15, 45],
} as const;
export const DEFAULTS = { duckDb: 8, attackFrames: 4, releaseFrames: 18,
  lowCutHz: 150, bedGapDb: 8, fxGapDb: 8, fadeInFrames: 0,
  fadeOutFrames: 30 };
/** Voice over ducked music while speech is present (final-check 13). */
export const MIN_VOICE_OVER_MUSIC_DB = 12;
export { TARGET_LUFS, TARGET_TRUE_PEAK };

/** The pack: duck, equalise, compress, then limit. Ceiling -8 dBFS,
 * so the loudness stage has room to reach its target. */
export const LIMITER = 'alimiter=limit=0.4:attack=5:release=60:level=0';

export interface MixPlan {
  /** Input order the graph expects: voice, music, fx (as present). */
  inputs: string[];
  graph: string;
  /** Label of the pre-loudness mix. */
  out: string;
  musicGainDb: number;
  fxGainDb: number;
  duckDb: number;
  warnings: string[];
}

function resolved(spec: MixSpec, warnings: string[]) {
  const pick = (name: keyof typeof LIMITS, v: number | undefined) => {
    const d = (DEFAULTS as Record<string, number>)[name] as number;
    const [lo, hi] = LIMITS[name];
    const x = v ?? d;
    if (x < lo || x > hi) {
      warnings.push(`${name} ${x} outside ${lo} to ${hi}; clamped`);
    }
    return clamp(x, lo, hi);
  };
  return { duck: pick('duckDb', spec.duckDb),
    attack: pick('attackFrames', spec.attackFrames),
    release: pick('releaseFrames', spec.releaseFrames),
    lowCut: pick('lowCutHz', spec.lowCutHz),
    fadeOut: pick('fadeOutFrames', spec.fadeOutFrames) };
}

/** Speech windows joined where the gap is under 0.6 s (the pack). */
export function joinWindows(w: Window[], fps: number): Window[] {
  const sorted = [...w].sort((a, b) => a.from - b.from);
  const out: Window[] = [];
  for (const x of sorted) {
    const last = out[out.length - 1];
    if (last && x.from - last.to < 0.6 * fps) {
      last.to = Math.max(last.to, x.to);
    } else out.push({ ...x });
  }
  return out;
}

/** Share of the duck (0 to 1) at second t: ramp up before each window. */
function duckShape(w: Window[], fps: number, a: number, r: number): string {
  const terms = w.map((x) => {
    const s = (x.from / fps).toFixed(4);
    const e = (x.to / fps).toFixed(4);
    return `min(clip((t-${s}+${(a / fps).toFixed(4)})/${(a / fps)
      .toFixed(4)},0,1),clip((${e}+${(r / fps).toFixed(4)}-t)/${(r / fps)
      .toFixed(4)},0,1))`;
  });
  return terms.length ? terms.reduce((x, y) => `max(${x},${y})`) : '0';
}

const f3 = (x: number) => x.toFixed(3);

/** The music leg alone (used by the graph and by tests). */
export function musicChain(spec: MixSpec, gainDb: number): string {
  const set: string[] = [];
  const p = resolved(spec, set);
  const win = joinWindows(spec.speech, spec.fps);
  const shape = duckShape(win, spec.fps, p.attack, p.release);
  const dur = spec.frames / spec.fps;
  const gain = (10 ** (-p.duck / 20)).toFixed(5);
  const lowCut = win.length
    ? `highpass=f=${p.lowCut}:enable='gt(${shape},0.01)'` : 'anull';
  const chain = [lowCut,
    `volume='1-(1-${gain})*(${shape})':eval=frame`,
    `volume=${gainDb.toFixed(2)}dB`];
  const fin = (spec.fadeInFrames ?? 0) / spec.fps;
  if (fin > 0) chain.push(`afade=t=in:d=${f3(fin)}`);
  const fo = p.fadeOut / spec.fps;
  chain.push(`afade=t=out:st=${f3(Math.max(0, dur - fo))}:d=${f3(fo)}`);
  return `asetnsamples=n=256:p=0,${chain.join(',')}`;
}

/** The effects leg: level below the voice, no ducking, faded out. */
export function fxChain(spec: MixSpec, gainDb: number): string {
  const dur = spec.frames / spec.fps;
  const fo = (spec.fadeOutFrames ?? DEFAULTS.fadeOutFrames) / spec.fps;
  return `volume=${gainDb.toFixed(2)}dB,afade=t=out:st=${
    f3(Math.max(0, dur - fo))}:d=${f3(fo)}`;
}

export function planMix(spec: MixSpec): MixPlan {
  const warnings: string[] = [];
  const p = resolved(spec, warnings);
  const bed = spec.bedGapDb ?? DEFAULTS.bedGapDb;
  const fxGap = spec.fxGapDb ?? DEFAULTS.fxGapDb;
  if (bed + p.duck < MIN_VOICE_OVER_MUSIC_DB) {
    warnings.push(`voice would sit only ${bed + p.duck} dB over the music`
      + ` in speech; at least ${MIN_VOICE_OVER_MUSIC_DB} dB is required`);
  }
  const musicGain = spec.stems.voice - bed - spec.stems.music;
  const fxGain = spec.stems.fx === undefined ? 0
    : spec.stems.voice - fxGap - spec.stems.fx;
  const hasFx = spec.stems.fx !== undefined;
  const legs = [`[1:a]${musicChain({ ...spec }, musicGain)}[m]`,
    '[0:a]anull[v]'];
  if (hasFx) legs.push(`[2:a]${fxChain(spec, fxGain)}[f]`);
  const ins = hasFx ? '[v][m][f]' : '[v][m]';
  legs.push(`${ins}amix=inputs=${hasFx ? 3 : 2}:normalize=0:`
    + `duration=longest,atrim=0:${f3(spec.frames / spec.fps)},${LIMITER}[mix]`);
  return { inputs: hasFx ? ['voice', 'music', 'fx'] : ['voice', 'music'],
    graph: legs.join(';'), out: '[mix]', musicGainDb: musicGain,
    fxGainDb: fxGain, duckDb: p.duck, warnings };
}

/** Loudness stage as audio.ts does it: pass 1 measures, pass 2 applies. */
export function normaliseFilter(measured?: {
  i: string; tp: string; lra: string; thresh: string; offset: string;
}): string {
  const base = `loudnorm=I=${TARGET_LUFS}:TP=${TARGET_TRUE_PEAK}:LRA=11`;
  if (!measured) return `${base}:print_format=json`;
  return `${base}:measured_I=${measured.i}:measured_TP=${measured.tp}:`
    + `measured_LRA=${measured.lra}:measured_thresh=${measured.thresh}:`
    + `offset=${measured.offset}:linear=true`;
}
