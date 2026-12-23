import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { mixAudio } from '../../src/audio';
import { measureLoudness } from '../../src/media';
import { readComposition } from '../../src/render';
import { composeSoundEvents, KIT, kindOf, renderEvent } from '../../src/sound';
import { SAMPLE_RATE } from '../../src/sound/rng';
import { decodeMono } from '../../src/sound/wav';
import { peakTime } from './helpers';
import type { Composition } from '../../src/schema';
import type { Prepared } from '../../src/scene';

const FPS = 30;
const FRAMES = 240;
const EVENTS = [{ event: 'bed', at: 0 }, { event: 'whoosh', at: 1 },
  { event: 'hit', at: 2.5 }, { event: 'rise', at: 4.5 },
  { event: 'tick', at: 6 }, { event: 'tick', at: 6.5 }];
let dir: string;
let landed: ReturnType<typeof composeSoundEvents>;
let mixed: string;
let dry: string;
let drylanded: ReturnType<typeof composeSoundEvents>;

function prepared(c: Record<string, unknown>): Prepared {
  const sources = Object.fromEntries((c.sources as { id: string;
    path: string }[]).map((s) => [s.id, { id: s.id, kind: 'sound',
    path: s.path, width: 0, height: 0, fps: 0, count: 0, url: '', dir: '',
    ext: '' }]));
  return { composition: c as unknown as Composition,
    sources, derived: {} } as unknown as Prepared;
}

beforeAll(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-'));
  landed = composeSoundEvents({ canvas: { width: 64, height: 64, fps: FPS,
    frames: FRAMES }, sources: [], cues: [], soundEvents: EVENTS }, dir);
  mixed = path.join(dir, 'mix.wav');
  await mixAudio(prepared(landed.composition), mixed);
  // The effects alone, so that a bed's pulse does not hide a peak.
  dry = path.join(dir, 'dry.wav');
  drylanded = composeSoundEvents({ canvas: { width: 64, height: 64,
    fps: FPS, frames: FRAMES }, sources: [], cues: [],
  soundEvents: EVENTS.filter((e) => e.event !== 'bed') }, dir);
  await mixAudio(prepared(drylanded.composition), dry);
}, 120000);
afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

describe('the made kit', () => {
  it('has the five sounds and refuses a name outside it', () => {
    expect([...KIT]).toEqual(['whoosh', 'tick', 'rise', 'hit', 'bed']);
    expect(kindOf('rise')).toBe('riser');
    expect(renderEvent({ event: 'nope', at: 1 }, FPS, 5)).toBeNull();
    expect(() => composeSoundEvents({ canvas: { fps: FPS, frames: 30 },
      soundEvents: [{ event: 'nope', at: 0.5 }] }, dir)).toThrow(/kit/);
    expect(() => composeSoundEvents({ canvas: { fps: FPS, frames: 30 },
      soundEvents: [{ event: 'hit', at: 5 }] }, dir)).toThrow(/inside/);
  });

  it('is the same sound for the same seed', () => {
    const a = renderEvent({ event: 'whoosh', at: 1, seed: 3 }, FPS, 5);
    const b = renderEvent({ event: 'whoosh', at: 1, seed: 3 }, FPS, 5);
    expect(a?.audio.left).toEqual(b?.audio.left);
  });

  it('takes the list out and adds ordinary sources and cues', () => {
    expect('soundEvents' in landed.composition).toBe(false);
    expect((landed.composition.cues as unknown[]).length).toBe(6);
    expect(landed.landings.length).toBe(6);
  });
});

describe('a composition file with soundEvents', () => {
  it('reads as an ordinary composition with its cues', () => {
    const c = JSON.parse(fs.readFileSync(path.join(__dirname,
      '../../compositions/test-piece.json'), 'utf8'));
    const file = path.join(dir, 'c.json');
    const frames = c.canvas.frames as number;
    fs.writeFileSync(file, JSON.stringify({ ...c, soundEvents: [
      { event: 'hit', at: (frames / c.canvas.fps) / 2 }] }));
    const r = readComposition(file);
    expect(r.cues.length).toBe((c.cues ?? []).length + 1);
  });
});

describe('sound in the file', () => {
  it('is at the platform loudness, with the true peak under the cap',
    async () => {
      const m = await measureLoudness(mixed);
      expect(Math.abs((m?.integrated ?? 0) + 14)).toBeLessThan(1);
      expect(m?.truePeak ?? 0).toBeLessThanOrEqual(-1);
    });

  it('puts each effect where its event is', async () => {
    const x = await decodeMono(dry, SAMPLE_RATE);
    // Every event but the bed: an empty list would check nothing.
    expect(drylanded.landings).toHaveLength(EVENTS.length - 1);
    for (const l of drylanded.landings) {
      const from = Math.max(0, l.atSeconds - 0.3);
      const win = x.slice(Math.round(from * SAMPLE_RATE),
        Math.round((l.atSeconds + 0.5) * SAMPLE_RATE));
      const found = from + peakTime(win);
      const off = found - l.atSeconds;
      process.stdout.write(`landing ${l.event} event ${l.atSeconds} s `
        + `peak ${found.toFixed(3)} s offset ${(off * 1000).toFixed(0)} ms\n`);
      expect(Math.abs(found - l.peakSeconds)).toBeLessThan(0.045);
    }
  });
});
