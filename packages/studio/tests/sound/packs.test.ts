import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { composeSoundEvents, expandSoundEvents, labelsOf, MEANINGS,
  PACK_NAMES, renderEvent, renderMeaning, type Meaning, type PackName }
  from '../../src/sound';
import { powerSpectrum } from '../../src/sound/fft';
import { SAMPLE_RATE } from '../../src/sound/rng';
import { mono, peakDb, peakTime, rmsDb } from './helpers';

const FPS = 30;
const SECONDS = 12;
const LIST = MEANINGS.map((m, i) => ({ event: m, at: 0.5 + i * 0.5 }));
let dir: string;

/** Power-weighted mean frequency, Hz. */
function centroid(x: Float32Array): number {
  const p = powerSpectrum(x, 8192);
  let num = 0;
  let den = 0;
  p.forEach((v, k) => { num += v * k * (SAMPLE_RATE / 8192); den += v; });
  return num / den;
}

const made = (m: Meaning, p: PackName) => renderMeaning(m, p, 1);

beforeAll(() => { dir = fs.mkdtempSync(path.join(os.tmpdir(), 'packs-')); });
afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

describe('the cue contract', () => {
  it('has at least 16 meanings and 4 packs', () => {
    expect(MEANINGS.length).toBeGreaterThanOrEqual(16);
    expect(PACK_NAMES.length).toBeGreaterThanOrEqual(4);
  });

  it('refuses a meaning or a pack that does not exist, with a reason',
    () => {
      expect(() => renderMeaning('nope' as Meaning, 'calm'))
        .toThrow(/not a meaning/);
      expect(() => renderMeaning('tap', 'loud' as PackName))
        .toThrow(/not a pack/);
    });

  it('is the same sound for the same seed', () => {
    const a = made('success', 'bold').audio.left;
    expect(renderMeaning('success', 'bold', 1).audio.left).toEqual(a);
  });
});

describe.each(PACK_NAMES)('pack %s, every meaning', (pack) => {
  it.each(MEANINGS)('%s: length, level, labels and landing', (m) => {
    const { audio, labels } = made(m, pack);
    expect(audio.left.length / SAMPLE_RATE).toBeCloseTo(labels.lengthSeconds,
      4);
    const [lo, hi] = labels.fitsSeconds;
    expect(labels.lengthSeconds).toBeGreaterThanOrEqual(lo);
    expect(labels.lengthSeconds).toBeLessThanOrEqual(hi);
    expect(peakDb(audio)).toBeCloseTo(-3, 1);
    expect(labels.useFor.length).toBeGreaterThan(10);
    expect(labels.avoidFor.length).toBeGreaterThan(10);
    expect(labels.underVoiceDb).toBeGreaterThan(0);
    expect(labels.syncAt).toBeLessThan(labels.lengthSeconds);
    // The loudest moment is at the moment the label names.
    const found = peakTime(mono(audio));
    expect(Math.abs(found - labels.syncAt)).toBeLessThan(0.06);
    expect(labelsOf(m, pack)).toEqual(labels);
  });
});

describe('the packs differ', () => {
  const pairs = PACK_NAMES.flatMap((a, i) =>
    PACK_NAMES.slice(i + 1).map((b) => [a, b] as const));

  it.each(MEANINGS)('%s differs in every pair of packs', (m) => {
    for (const [a, b] of pairs) {
      const x = made(m, a);
      const y = made(m, b);
      const len = Math.abs(x.labels.lengthSeconds - y.labels.lengthSeconds)
        / Math.max(x.labels.lengthSeconds, y.labels.lengthSeconds);
      const cx = centroid(mono(x.audio));
      const cy = centroid(mono(y.audio));
      const bright = Math.abs(cx - cy) / Math.max(cx, cy);
      const level = Math.abs(rmsDb(mono(x.audio)) - rmsDb(mono(y.audio)));
      expect(len + bright + level / 10, `${m} ${a} v ${b}`)
        .toBeGreaterThan(0.1);
    }
  });

  it('crisp is brighter than warm, and bold sits closer to the voice',
    () => {
      const mean = (p: PackName) => MEANINGS.reduce((s, m) =>
        s + centroid(mono(made(m, p).audio)), 0) / MEANINGS.length;
      expect(mean('crisp')).toBeGreaterThan(mean('warm') * 1.5);
      expect(labelsOf('tap', 'bold').underVoiceDb)
        .toBeLessThan(labelsOf('tap', 'calm').underVoiceDb);
    });
});

describe('one cue list in every pack', () => {
  const frames = SECONDS * FPS;
  const film = { canvas: { width: 64, height: 64, fps: FPS, frames },
    sources: [], cues: [], soundEvents: LIST };

  it.each(PACK_NAMES)('%s: each file lands on its event', (pack) => {
    const r = composeSoundEvents({ ...film, soundPack: pack },
      path.join(dir, pack));
    expect('soundPack' in r.composition).toBe(false);
    expect(r.landings.length).toBe(LIST.length);
    for (const l of r.landings) {
      const labels = labelsOf(l.event as Meaning, pack);
      const size = fs.statSync(l.file).size;
      expect(size).toBeGreaterThanOrEqual(labels.lengthSeconds
        * SAMPLE_RATE * 8);
      expect(Math.abs(l.peakSeconds - l.atSeconds)).toBeLessThan(1 / FPS);
    }
  });

  it('refuses a meaning without a pack, and an unknown pack', () => {
    expect(() => composeSoundEvents(film, dir)).toThrow(/soundPack/);
    expect(() => composeSoundEvents({ ...film, soundPack: 'loud' }, dir))
      .toThrow(/not a pack/);
  });

  it('keeps the old cue names the same with or without a pack', () => {
    for (const n of ['tick', 'hit', 'rise', 'bed', 'badge', 'join']) {
      const a = renderEvent({ event: n, at: 3 }, FPS, 8);
      const b = renderEvent({ event: n, at: 3 }, FPS, 8, 'bold');
      expect(b?.audio.left).toEqual(a?.audio.left);
    }
    expect(expandSoundEvents({ soundPack: 'calm' })).not.toHaveProperty(
      'soundPack');
  });
});
