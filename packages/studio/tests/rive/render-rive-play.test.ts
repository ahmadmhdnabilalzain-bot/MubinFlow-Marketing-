// Timeline animations (no state machine), frames streamed to disk in
// batches, and the total-pixels limit. The live cases skip when there
// is no Chromium or no Rive runtime; the limits need neither.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { findChromium } from '../../src/browser';
import {
  MAX_TOTAL_PIXELS, batchSize, renderRive,
} from '../../src/rive/render-rive';
import { findRiveRuntime } from '../../src/rive/runtime';

const BIRB = path.join(import.meta.dirname,
  '../../../../lab/cap-map/video-b/cm-vb-rive-play/source/birb.riv');
const live = findChromium() && findRiveRuntime() ? describe : describe.skip;
const tmp = (): string => fs.mkdtempSync(path.join(os.tmpdir(), 'rive-'));
const read = (fs0: string[]): string[] =>
  fs0.map((f) => fs.readFileSync(f).toString('base64'));
const base = { file: BIRB, width: 96, height: 96, frames: 6 };

describe('the size of a run', () => {
  it('refuses more pixels than the limit, in words, before any work',
    async () => {
      const out = path.join(tmp(), 'never');
      await expect(renderRive({ ...base, outDir: out, width: 4096,
        height: 4096, frames: 1800 })).rejects.toThrow(
        '1800 frames of 4096x4096 draw 30,198,988,800 pixels; a run may '
        + 'draw at most 4,000,000,000. Use fewer frames or a smaller size.');
      expect(fs.existsSync(out)).toBe(false);
    });

  it('lets a minute of 1080p at 30 fps through', () => {
    expect(1920 * 1080 * 1800).toBeLessThanOrEqual(MAX_TOTAL_PIXELS);
  });

  it('reads fewer frames at a time as they grow', () => {
    expect(batchSize(96, 96)).toBe(60);
    expect(batchSize(1920, 1080)).toBe(30);
    expect(batchSize(4096, 4096)).toBe(3);
  });
});

live('a timeline animation with no state machine', () => {
  it('plays the first animation of an artboard with no machine',
    async () => {
      const r = await renderRive({ ...base, outDir: tmp(),
        artboard: 'starSingle' });
      expect([r.stateMachine, r.animation, r.inputs])
        .toEqual([null, 'starBurst', []]);
      expect(r.frames).toHaveLength(6);
      expect(new Set(read(r.frames)).size).toBeGreaterThan(1);
    });

  it('plays a plain artboard whose animation is a still', async () => {
    const r = await renderRive({ ...base, outDir: tmp(), frames: 2,
      artboard: 'LayoutStatic' });
    expect([r.stateMachine, r.animation]).toEqual([null, 'Animation 1']);
    expect(r.frames).toHaveLength(2);
  });

  it('plays a named animation, and the timeline moves', async () => {
    const r = await renderRive({ ...base, outDir: tmp(), artboard: 'birb',
      animation: 'slowDance', frames: 12 });
    expect([r.stateMachine, r.animation]).toEqual([null, 'slowDance']);
    expect(new Set(read(r.frames)).size).toBeGreaterThan(6);
  });

  it('refuses an animation the artboard lacks, with its names', async () => {
    await expect(renderRive({ ...base, outDir: tmp(), artboard: 'birb',
      animation: 'jump' })).rejects.toThrow(
      'Artboard "birb" has no animation named "jump". Its animations '
      + 'are: idle, lookUp, slowDance.');
  });

  it('refuses an input for an animation, writing nothing', async () => {
    const out = path.join(tmp(), 'never');
    await expect(renderRive({ ...base, outDir: out, artboard: 'starSingle',
      inputs: { dance: true } })).rejects.toThrow(/no inputs to set/);
    expect(fs.existsSync(out)).toBe(false);
  });

  it('still plays a state machine as before', async () => {
    const r = await renderRive({ ...base, outDir: tmp(), artboard: 'birb',
      inputs: { dance: true } });
    expect([r.stateMachine, r.animation]).toEqual(['birb', null]);
    expect(r.inputs).toEqual([{ name: 'dance', kind: 'boolean',
      value: true }]);
  });
});

live('frames streamed to disk', () => {
  it('writes a run of several batches in order, none missing', async () => {
    const outDir = tmp();
    const r = await renderRive({ ...base, outDir, frames: 130,
      artboard: 'birb', animation: 'idle' });
    expect(r.frames).toHaveLength(130);
    expect(r.visiblePixels).toHaveLength(130);
    expect(fs.readdirSync(outDir).sort()).toEqual(
      r.frames.map((f) => path.basename(f)));
    expect(path.basename(r.frames[129] as string)).toBe('frame-0129.png');
    expect(new Set(read(r.frames.slice(55, 65))).size).toBeGreaterThan(1);
  });
});
