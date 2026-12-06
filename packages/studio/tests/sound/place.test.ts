import { describe, expect, it } from 'vitest';
import { peakFrame } from '../../src/sound/cues';
import { placeCues } from '../../src/sound/place';
import { renderTrack } from '../../src/sound/track';

describe('placement', () => {
  it('a whoosh peaks at the middle of its join', () => {
    const { cues } = placeCues([{ kind: 'join', from: 40, to: 52 }], 30);
    const c = cues[0]!;
    expect(c.type).toBe('whoosh');
    expect(c.peak).toBe(46);
    expect(c.frame + peakFrame(c.type, c.frames)).toBeCloseTo(46, 9);
  });

  it('a hit starts one to two frames before the picture', () => {
    for (const lead of [undefined, 0, 1, 2, 5]) {
      const ev = { kind: 'hit' as const, at: 60,
        ...(lead === undefined ? {} : { lead }) };
      const { cues } = placeCues([ev], 30);
      const early = 60 - cues[0]!.frame;
      expect(early).toBeGreaterThanOrEqual(1);
      expect(early).toBeLessThanOrEqual(2);
    }
  });

  it('a riser ends on the reveal', () => {
    const { cues } = placeCues([{ kind: 'reveal', at: 90 }], 30);
    const c = cues[0]!;
    expect(c.frame + c.frames).toBe(90);
  });

  it('counter ticks are spread over the count', () => {
    const { cues } = placeCues(
      [{ kind: 'counter', from: 30, to: 60, ticks: 4 }], 30);
    expect(cues.map((c) => c.frame)).toEqual([30, 40, 50, 60]);
    expect(new Set(cues.map((c) => c.seed)).size).toBe(4);
  });

  it('is data in, data out: the same input gives the same output', () => {
    const ev = [{ kind: 'badge' as const, at: 20 },
      { kind: 'tap' as const, at: 30 }];
    expect(placeCues(ev, 30, 5)).toEqual(placeCues(ev, 30, 5));
  });

  it('warns on accents under three seconds apart and early starts', () => {
    const r = placeCues([{ kind: 'hit', at: 1 },
      { kind: 'badge', at: 40 }], 30);
    expect(r.cues[0]!.frame).toBe(0);
    expect(r.warnings.length).toBe(2);
    const calm = placeCues([{ kind: 'hit', at: 30 },
      { kind: 'badge', at: 150 }], 30);
    expect(calm.warnings).toEqual([]);
  });
});

describe('track', () => {
  it('puts each cue at its frame, quieter ones below the loudest', () => {
    const { cues } = placeCues([{ kind: 'hit', at: 30 },
      { kind: 'tap', at: 120 }], 30);
    const t = renderTrack(cues, 30, 180);
    expect(t.left.length).toBe(48000 * 6);
    const peak = (a: number, b: number) => {
      let p = 0;
      for (let i = a; i < b; i++) p = Math.max(p, Math.abs(t.left[i] ?? 0));
      return p;
    };
    const hit = peak(0, 48000 * 2);
    const tap = peak(48000 * 3.8, 48000 * 4.3);
    expect(hit).toBeGreaterThan(0.5);
    expect(20 * Math.log10(tap / hit)).toBeCloseTo(-10, 0);
    expect(peak(48000 * 2.2, 48000 * 3.7)).toBeLessThan(1e-4);
  });
});
