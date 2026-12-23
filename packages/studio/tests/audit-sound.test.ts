import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { afterEach, describe, expect, it } from 'vitest';
import { mixAudio } from '../src/audio';
import { loadSound } from '../src/scenes/sound';
import { registerCueSynth } from '../src/scenes/sound-hook';

const tmp = (): string => fs.mkdtempSync(path.join(os.tmpdir(), 'aud-'));

function scene(cues: unknown): { root: string; work: string } {
  const root = tmp();
  fs.writeFileSync(path.join(root, 'cues.json'),
    JSON.stringify({ cues }));
  return { root, work: tmp() };
}

afterEach(() => registerCueSynth(null));

describe('cues of a scene', () => {
  const bad = [
    [{ id: '../../out', event: 'hit', at: 0 }],
    [{ id: 'wav', event: 'hit', at: 0 }],
    [{ id: 'a', event: 'hit' }, { id: 'a', event: 'hit' }],
    [{ event: 'hit', at: 'soon' }],
    [null],
  ];
  it.each(bad)('are refused in words when malformed: %j', async (...c) => {
    let asked = 0;
    registerCueSynth(async () => { asked += 1; return []; });
    const s = scene(c);
    await expect(loadSound(s.root, 30, 2, s.work)).rejects
      .toMatchObject({ refusal: { code: 'bad-sound' } });
    expect(asked).toBe(0);
  });

  it('lists an event the engine did not make', async () => {
    registerCueSynth(async () => []);
    const s = scene([{ event: 'mystery', at: 1 }]);
    const out = await loadSound(s.root, 30, 2, s.work);
    expect(out.unsounded).toEqual(['mystery@1']);
  });
});

describe('a silent track', () => {
  it('mixes to a silent file instead of failing', async () => {
    const dir = tmp();
    const file = path.join(dir, 'quiet.wav');
    execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i',
      'anullsrc=r=48000:cl=stereo', '-t', '1', file]);
    const out = path.join(dir, 'mix.wav');
    const pre = { composition: { canvas: { fps: 30, frames: 30 },
      cues: [{ id: 'q', source: 's', role: 'bed', at: 0, gainDb: 0,
        fadeInFrames: 0, fadeOutFrames: 0 }] },
    sources: { s: { path: file } }, derived: {} };
    await expect(mixAudio(pre as never, out)).resolves.toBe(true);
    expect(fs.existsSync(out)).toBe(true);
  });
});
