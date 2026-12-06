import { describe, expect, it } from 'vitest';
import { bandShare, powerSpectrum } from '../../src/sound/fft';
import { SAMPLE_RATE } from '../../src/sound/rng';
import { MOODS, renderBed, renderClickTrack, renderVoiceLike }
  from '../../src/sound/signals';
import { encodeWav } from '../../src/sound/wav';
import { peakDb, rmsDb } from './helpers';

describe('generated bed', () => {
  it.each(Object.keys(MOODS) as (keyof typeof MOODS)[])(
    '%s: the right length, quiet enough, same seed same samples', (mood) => {
      const a = renderBed({ mood, bpm: 100, seconds: 3, seed: 4 });
      expect(a.left.length).toBe(3 * SAMPLE_RATE);
      expect(peakDb(a)).toBeLessThan(-3);
      expect(peakDb(a)).toBeGreaterThan(-30);
      const b = renderBed({ mood, bpm: 100, seconds: 3, seed: 4 });
      expect(encodeWav(a).equals(encodeWav(b))).toBe(true);
    });

  it('the moods differ in brightness', () => {
    const share = (m: keyof typeof MOODS) => bandShare(powerSpectrum(
      renderBed({ mood: m, bpm: 100, seconds: 3, seed: 1 }).left, 1 << 17),
    SAMPLE_RATE, 1000, 12000);
    expect(share('bright')).toBeGreaterThan(share('warm'));
    expect(share('warm')).toBeGreaterThan(share('calm'));
  });

  it('has a pulse at the tempo: louder on the beat than between', () => {
    const x = renderBed({ mood: 'bright', bpm: 120, seconds: 4, seed: 1 })
      .left;
    const at = (t: number) => rmsDb(x.slice(Math.round(t * SAMPLE_RATE),
      Math.round((t + 0.03) * SAMPLE_RATE)));
    expect(at(1.0)).toBeGreaterThan(at(1.25) - 0.5);
    const band = (a: number, b: number) => powerSpectrum(
      x.slice(Math.round(a * SAMPLE_RATE), Math.round(b * SAMPLE_RATE)),
      1 << 12);
    const low = (p: Float64Array) => bandShare(p, SAMPLE_RATE, 40, 90);
    expect(low(band(1.0, 1.1))).toBeGreaterThan(low(band(1.25, 1.35)));
  });
});

describe('test signals', () => {
  it('the voice-like signal speaks only inside its windows', () => {
    const v = renderVoiceLike(4, [{ from: 1, to: 2 }], 1);
    const seg = (a: number, b: number) => rmsDb(
      v.slice(a * SAMPLE_RATE, b * SAMPLE_RATE));
    expect(seg(1.1, 1.9)).toBeGreaterThan(-30);
    expect(seg(2.2, 3.8)).toBeLessThan(-120);
  });

  it('the click track has a click on each beat time', () => {
    const c = renderClickTrack(120, 2, 0.1);
    for (const t of [0.1, 0.6, 1.1, 1.6]) {
      expect(Math.abs(c[Math.round(t * SAMPLE_RATE) + 40] ?? 0))
        .toBeGreaterThan(0.05);
    }
    expect(Math.abs(c[Math.round(0.35 * SAMPLE_RATE)] ?? 0)).toBe(0);
  });
});
