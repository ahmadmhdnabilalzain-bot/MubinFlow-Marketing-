import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ANALYSIS_RATE, findBeats } from '../../src/sound/finder';
import { renderClickTrack } from '../../src/sound/signals';
import { decodeMono, dualMono, writeWav } from '../../src/sound/wav';

let dir: string;
beforeAll(() => { dir = fs.mkdtempSync(path.join(os.tmpdir(), 'beat-')); });
afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

async function analyse(bpm: number, offset: number) {
  const file = path.join(dir, `c${bpm}-${offset}.wav`);
  writeWav(file, dualMono(renderClickTrack(bpm, 16, offset)));
  return findBeats(await decodeMono(file, ANALYSIS_RATE), 30);
}

describe('beat finder on click tracks', () => {
  const SWEEP = Array.from({ length: 16 }, (_, i) =>
    [60 + i * 8, 0.13 + ((60 + i * 8) % 7) * 0.05] as [number, number]);
  it.each<[number, number]>([[80, 0.2], [100, 0.31], [103, 0.45],
    [120, 0], [128, 0.4], [150, 0.1], [168, 0.17], [172, 0.25], ...SWEEP])(
    '%i bpm: tempo within 1 bpm, beats within 1 frame',
    async (bpm, offset) => {
    const r = await analyse(bpm, offset);
    expect(Math.abs(r.bpm - bpm)).toBeLessThan(1);
    const truth: number[] = [];
    for (let t = offset; t < 15.95; t += 60 / bpm) truth.push(t);
    // Every found beat is within one frame of a true beat.
    for (const b of r.beats) {
      const d = Math.min(...truth.map((t) => Math.abs(t - b)));
      expect(d).toBeLessThanOrEqual(1 / 30);
    }
    // And most true beats are found (the first may be lost).
    expect(r.beats.length).toBeGreaterThanOrEqual(truth.length - 2);
  }, 60000);
});
