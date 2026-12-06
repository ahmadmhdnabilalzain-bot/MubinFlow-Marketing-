// A scene's cues.json names events with no file: the made kit gives
// them sound, and the scene route's own mixer puts them in the file.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { mixAudio } from '../../src/audio';
import { measureLoudness } from '../../src/media';
import { loadSound } from '../../src/scenes/sound';
import { registerCueSynth } from '../../src/scenes/sound-hook';
import { registerKitSynth } from '../../src/sound';
import { SAMPLE_RATE } from '../../src/sound/rng';
import { decodeMono } from '../../src/sound/wav';
import { peakTime } from './helpers';

let dir: string;
beforeAll(() => { dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sc-')); });
afterAll(() => {
  registerCueSynth(null);
  fs.rmSync(dir, { recursive: true, force: true });
});

const cues = (list: unknown[]) => fs.writeFileSync(
  path.join(dir, 'cues.json'), JSON.stringify({ cues: list }));

describe('events in a scene', () => {
  it('are listed as unsounded while no synth is registered', async () => {
    registerCueSynth(null);
    cues([{ event: 'tick', at: 1 }]);
    const s = await loadSound(dir, 30, 4, dir);
    expect(s.unsounded).toEqual(['tick@1']);
  });

  it('are mixed in once the kit is registered', async () => {
    registerKitSynth();
    cues([{ event: 'whoosh', at: 1 }, { event: 'hit', at: 2 },
      { event: 'rise', at: 4 }, { event: 'tick', at: 4.6 },
      { event: 'whoosh', at: 0.1 }]);
    const s = await loadSound(dir, 30, 5, dir);
    expect(s.unsounded).toEqual([]);
    const wav = path.join(dir, 'scene.wav');
    expect(await mixAudio(s.prepared as never, wav)).toBe(true);
    const m = await measureLoudness(wav);
    process.stdout.write(`scene mix ${m?.integrated} LUFS `
      + `peak ${m?.truePeak}\n`);
    expect(Math.abs((m?.integrated ?? 0) + 14)).toBeLessThan(1.5);
    const x = await decodeMono(wav, SAMPLE_RATE);
    for (const at of [1, 2, 4, 4.6]) {
      const from = at - 0.3;
      const win = x.slice(Math.round(from * SAMPLE_RATE),
        Math.round((at + 0.3) * SAMPLE_RATE));
      const off = from + peakTime(win) - at;
      process.stdout.write(`scene cue at ${at} s offset ${off * 1000} ms\n`);
      expect(Math.abs(off)).toBeLessThan(0.07);
    }
  });
});
