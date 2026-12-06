import { describe, expect, it } from 'vitest';
import { CUE_TYPES, LENGTH_LIMITS, peakFrame, renderCue, TAIL_SECONDS,
  type CueType } from '../../src/sound/cues';
import { bandShare, powerSpectrum } from '../../src/sound/fft';
import { SAMPLE_RATE } from '../../src/sound/rng';
import { encodeWav } from '../../src/sound/wav';
import { mono, peakDb, peakTime, span } from './helpers';

const FPS = 30;
const LEN: Record<CueType, number> = { whoosh: 30, hit: 18, tick: 5,
  pop: 8, riser: 36, sub: 45, click: 4 };
// Shortest span (s) within 30 dB of the peak: a tick is brief by design.
const MIN_SPAN: Partial<Record<CueType, number>> = { tick: 0.02,
  click: 0.012, pop: 0.04 };
// Band each type promises: [low Hz, high Hz, least share of energy].
const BAND: Record<CueType, [number, number, number]> = {
  whoosh: [200, 6000, 0.9], hit: [20, 300, 0.85], tick: [1500, 9000, 0.85],
  pop: [250, 1200, 0.9], riser: [150, 9000, 0.9], sub: [30, 130, 0.95],
  click: [900, 6000, 0.8],
};

describe.each(CUE_TYPES)('cue %s', (type) => {
  const frames = LEN[type];
  const dry = renderCue({ type, frames, seed: 7 });
  const wet = renderCue({ type, frames, seed: 7, width: 1 });

  it('peaks within one frame of its designed frame', () => {
    const want = peakFrame(type, frames) / FPS;
    expect(Math.abs(peakTime(mono(dry)) - want)).toBeLessThanOrEqual(1 / FPS);
    expect(Math.abs(peakTime(mono(wet)) - want)).toBeLessThanOrEqual(1 / FPS);
  });

  it('does not outlast the event, and is not cut short', () => {
    const s = span(mono(dry), 30);
    expect(s.to).toBeLessThanOrEqual((frames + 1) / FPS);
    expect(s.to).toBeGreaterThanOrEqual(
      MIN_SPAN[type] ?? 0.5 * frames / FPS);
    const w = span(mono(wet), 30);
    expect(w.to).toBeLessThanOrEqual((frames / FPS) + TAIL_SECONDS + 1 / FPS);
  });

  it('keeps its energy in the promised band', () => {
    const p = powerSpectrum(mono(dry), 1 << 16);
    const [lo, hi, least] = BAND[type];
    expect(bandShare(p, SAMPLE_RATE, lo, hi)).toBeGreaterThanOrEqual(least);
  });

  it('stays under -1 dBFS and is not silent', () => {
    for (const c of [dry, wet]) {
      expect(peakDb(c)).toBeLessThan(-1);
      expect(peakDb(c)).toBeGreaterThan(-6);
    }
  });

  it('is the same for the same seed, different for another', () => {
    const again = renderCue({ type, frames, seed: 7 });
    expect(encodeWav(again).equals(encodeWav(dry))).toBe(true);
    if (type === 'whoosh' || type === 'riser') {
      const other = renderCue({ type, frames, seed: 8 });
      expect(encodeWav(other).equals(encodeWav(dry))).toBe(false);
    }
  });

  it('has a length inside the specification limits', () => {
    const [lo, hi] = LENGTH_LIMITS[type];
    expect(lo).toBeGreaterThanOrEqual(4);
    expect(hi).toBeLessThanOrEqual(60);
    const len = renderCue({ type, frames: 500 }).left.length;
    expect(len).toBe(Math.round(hi * SAMPLE_RATE / FPS));
  });
});

describe('cue shape', () => {
  it('a riser grows in brightness toward its end', () => {
    const x = mono(renderCue({ type: 'riser', frames: 36, seed: 3 }));
    const q = Math.floor(x.length / 4);
    const hi = (a: Float32Array) =>
      bandShare(powerSpectrum(a, 1 << 15), SAMPLE_RATE, 2000, 12000);
    expect(hi(x.slice(3 * q - 1, 4 * q))).toBeGreaterThan(
      hi(x.slice(0, q)) * 2);
  });

  it('width gives a different left and right', () => {
    const c = renderCue({ type: 'whoosh', frames: 30, seed: 3, width: 1 });
    let d = 0;
    c.left.forEach((v, i) => { d += Math.abs(v - (c.right[i] ?? 0)); });
    expect(d).toBeGreaterThan(1);
    const m = renderCue({ type: 'whoosh', frames: 30, seed: 3 });
    expect(m.left.every((v, i) => v === m.right[i])).toBe(true);
  });

  it('gain lowers the peak by the stated amount', () => {
    const a = peakDb(renderCue({ type: 'hit', frames: 18 }));
    const b = peakDb(renderCue({ type: 'hit', frames: 18, gainDb: -10 }));
    expect(a - b).toBeCloseTo(10, 1);
  });
});
