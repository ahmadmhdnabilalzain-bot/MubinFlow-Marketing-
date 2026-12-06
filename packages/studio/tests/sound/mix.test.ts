import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { measureLoudness, run } from '../../src/media';
import { planMix, joinWindows, type MixSpec } from '../../src/sound/mix';
import { musicChain, TARGET_LUFS } from '../../src/sound/mix';
import { renderMix } from '../../src/sound/render';
import { SAMPLE_RATE } from '../../src/sound/rng';
import { renderBed, renderVoiceLike } from '../../src/sound/signals';
import { detectSpeech } from '../../src/sound/speech';
import { decodeMono, dualMono, writeWav } from '../../src/sound/wav';
import { rmsDb } from './helpers';

const FPS = 30;
const FRAMES = 330; // 11 s
const SPEECH = [{ from: 60, to: 150 }, { from: 210, to: 300 }];
let dir: string;
const f = (n: string) => path.join(dir, n);
let spec: MixSpec;

const bandRms = async (file: string, a: number, b: number) => rmsDb(
  await decodeMono(file, SAMPLE_RATE, { from: a, length: b - a }));

beforeAll(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mix-'));
  const sec = FRAMES / FPS;
  const voice = renderVoiceLike(sec, SPEECH.map(
    (w) => ({ from: w.from / FPS, to: w.to / FPS })), 3);
  writeWav(f('voice.wav'), dualMono(voice));
  writeWav(f('music.wav'), renderBed({ mood: 'bright', bpm: 120,
    seconds: sec, root: 57, seed: 2 }));
  const [v, m] = await Promise.all(['voice', 'music'].map(
    (n) => measureLoudness(f(`${n}.wav`))));
  spec = { fps: FPS, frames: FRAMES, speech: SPEECH,
    stems: { voice: v!.integrated, music: m!.integrated } };
}, 60000);
afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

async function musicOnly(s: MixSpec, gain: number, out: string,
  hp = true) {
  await run('ffmpeg', ['-v', 'error', '-y', '-i', f('music.wav'), '-af',
    `${musicChain(s, gain)}${hp ? ',highpass=f=500' : ''}`, out]);
}

describe('duck', () => {
  it('is as deep as stated, within 1 dB, and returns', async () => {
    for (const duckDb of [6, 8, 12]) {
      const s = { ...spec, duckDb };
      await musicOnly(s, 0, f('ducked.wav'));
      await musicOnly({ ...s, speech: [] }, 0, f('flat.wav'));
      const at = async (a: number, b: number) =>
        (await bandRms(f('ducked.wav'), a, b))
        - (await bandRms(f('flat.wav'), a, b));
      expect(await at(3, 4.5)).toBeCloseTo(-duckDb, 0);
      expect(Math.abs((await at(3, 4.5)) + duckDb)).toBeLessThan(1);
      expect(Math.abs(await at(0.2, 1.4))).toBeLessThan(0.5);
      expect(Math.abs(await at(5.8, 6.4))).toBeLessThan(0.5);
    }
  }, 60000);

  it('starts before the first word and releases after the last', async () => {
    await musicOnly(spec, 0, f('d.wav'));
    await musicOnly({ ...spec, speech: [] }, 0, f('fl.wav'));
    const rel = async (a: number, b: number) =>
      (await bandRms(f('d.wav'), a, b)) - (await bandRms(f('fl.wav'), a, b));
    // The window opens at 2.0 s: ducked by 2.0 s, free 0.3 s earlier.
    expect(await rel(2.0, 2.15)).toBeLessThan(-6.5);
    expect(await rel(1.6, 1.75)).toBeGreaterThan(-1);
    // The first window closes at 5.0 s; release 18 frames, so free by 5.9.
    expect(await rel(5.7, 5.9)).toBeGreaterThan(-3);
  }, 60000);

  it('joins speech windows closer than 0.6 s', () => {
    const j = joinWindows([{ from: 0, to: 30 }, { from: 40, to: 70 },
      { from: 200, to: 230 }], 30);
    expect(j).toEqual([{ from: 0, to: 70 }, { from: 200, to: 230 }]);
  });

  it('finds speech windows in the voice stem, threshold from the voice',
    async () => {
      const w = detectSpeech(await decodeMono(f('voice.wav')), FPS);
      expect(joinWindows(w, FPS).length).toBe(2);
      const first = joinWindows(w, FPS)[0]!;
      expect(Math.abs(first.from - 60)).toBeLessThanOrEqual(3);
      expect(Math.abs(first.to - 150)).toBeLessThanOrEqual(3);
    });
});

describe('levels', () => {
  it('voice sits at least 12 dB over the ducked music in speech',
    async () => {
      const plan = planMix(spec);
      expect(plan.warnings).toEqual([]);
      await musicOnly(spec, plan.musicGainDb, f('m2.wav'), false);
      const seg = async (file: string) => {
        const x = await decodeMono(file, SAMPLE_RATE,
          { from: 3, length: 1.5 });
        writeWav(`${file}.seg.wav`, dualMono(x));
        return (await measureLoudness(`${file}.seg.wav`)).integrated;
      };
      const gap = (await seg(f('voice.wav'))) - (await seg(f('m2.wav')));
      expect(gap).toBeGreaterThanOrEqual(12);
    }, 60000);

  it('warns when the music would sit too close under the voice', () => {
    const w = planMix({ ...spec, bedGapDb: 2, duckDb: 6 }).warnings;
    expect(w.some((x) => x.includes('at least 12'))).toBe(true);
    expect(planMix({ ...spec, duckDb: 20 }).warnings.length).toBe(1);
  });

  it('renders to the loudness target without clipping', async () => {
    const plan = planMix(spec);
    await renderMix(plan, [f('voice.wav'), f('music.wav')], f('out.wav'));
    const m = await measureLoudness(f('out.wav'));
    expect(Math.abs(m.integrated - TARGET_LUFS)).toBeLessThan(1);
    expect(m.truePeak).toBeLessThan(-1);
    const x = await decodeMono(f('out.wav'));
    let top = 0;
    for (const v of x) top = Math.max(top, Math.abs(v));
    expect(top).toBeLessThan(0.99);
  }, 120000);
});
