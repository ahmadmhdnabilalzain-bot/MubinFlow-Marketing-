import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { beatExact, beatGrid, cutsTooDense, snapToBeat }
  from '../../src/sound/grid';

describe('beat grid', () => {
  it('lists round(n x 60 x fps / bpm)', () => {
    const g = beatGrid({ bpm: 128, fps: 30, frames: 300 });
    g.forEach((b, n) => {
      expect(b.frame).toBe(Math.round((n * 60 * 30) / 128));
    });
    expect(beatExact(1, 128, 30)).toBeCloseTo(14.0625, 4);
    expect(beatGrid({ bpm: 120, fps: 30, frames: 61 }).map((b) => b.frame))
      .toEqual([0, 15, 30, 45, 60]);
  });

  it('does not drift: under 1 frame over 60 seconds', () => {
    fc.assert(fc.property(fc.integer({ min: 60, max: 180 }),
      fc.constantFrom(24, 25, 30, 60), (bpm, fps) => {
        const g = beatGrid({ bpm, fps, frames: 60 * fps });
        return g.every((b) => Math.abs(b.frame - b.exact) <= 0.5)
          && g.length === bpm;
      }));
  });

  it('applies swing to off subdivisions only', () => {
    const g = beatGrid({ bpm: 120, fps: 30, frames: 31, subdivisions: 2,
      swing: 30 });
    expect(g.map((b) => b.exact)).toEqual([0, 7.5 + 0.3 * 7.5, 15,
      22.5 + 0.3 * 7.5, 30]);
    expect(g.filter((b) => b.sub === 0).map((b) => b.frame))
      .toEqual([0, 15, 30]);
    const capped = beatGrid({ bpm: 120, fps: 30, frames: 16,
      subdivisions: 2, swing: 90 });
    expect(capped[1]!.exact).toBeCloseTo(7.5 + 0.3 * 7.5, 9);
  });

  it('numbers bars, beats and accents', () => {
    const g = beatGrid({ bpm: 120, fps: 30, frames: 150, beatsPerBar: 3,
      accents: [2, 0, 1] });
    expect(g[3]).toMatchObject({ bar: 1, beat: 0, accent: 2 });
    expect(g[4]).toMatchObject({ bar: 1, beat: 1, accent: 0 });
    expect(g[2]!.accent).toBe(1);
  });

  it('offsets the first beat and rejects tempos out of range', () => {
    expect(beatGrid({ bpm: 120, fps: 30, frames: 40, offsetFrames: 5 })
      .map((b) => b.frame)).toEqual([5, 20, 35]);
    expect(() => beatGrid({ bpm: 200, fps: 30, frames: 40 })).toThrow();
  });

  it('snaps to the nearest beat within two frames, else nothing', () => {
    const g = beatGrid({ bpm: 120, fps: 30, frames: 120 });
    expect(snapToBeat(16, g)).toBe(15);
    expect(snapToBeat(17, g)).toBe(15);
    expect(snapToBeat(18, g)).toBe(null);
    expect(snapToBeat(13, g, 2)).toBe(15);
    expect(snapToBeat(22, g, 8)).toBe(15);
  });

  it('flags a cut on every beat when beats are under 8 frames apart', () => {
    const fast = beatGrid({ bpm: 180, fps: 30, frames: 120,
      subdivisions: 2 }).map((b) => b.frame);
    expect(cutsTooDense(fast, 30)).toBe(true);
    expect(cutsTooDense([0, 15, 30], 30)).toBe(false);
  });
});
