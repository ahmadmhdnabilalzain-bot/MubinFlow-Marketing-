// Step 3 of the no-drawn-objects rule (5ad): the stroke, the morph and
// the write-on draw our fixed marks and our own type, never an outline
// an agent makes up.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { drawnRefusal } from '../src/drawn';
import { propsOf, DUBAI } from '../src/families/write-on/cases';
import { checkOutlines } from '../src/outline-door';
import { prepare } from '../src/prepare';
import type { Composition } from '../src/schema';

const CUP = 'M0 0 L90 0 L75 100 L15 100 Z';
const WHY = /never drawn in code/;

describe('free outlines are refused at the film door', () => {
  it.each([
    ['gfx-stroke', { shape: 'path', path: CUP }],
    ['gfx-stroke', { shape: 'underline', path: CUP }],
    ['path-morph', { fromShape: 'path', fromPath: CUP }],
    ['path-morph', { fromShape: 'box', toShape: 'path', toPath: CUP }],
    ['path-morph', { fromPath: CUP }],
  ])('%s %o', (id, props) => {
    expect(drawnRefusal(id, props)).toMatch(WHY);
  });

  it.each([
    ['gfx-stroke', { shape: 'swash' }],
    ['gfx-stroke', {}],
    ['path-morph', {}],
    ['path-morph', { fromShape: 'circle', toShape: 'box' }],
  ])('keeps %s %o', (id, props) => {
    expect(drawnRefusal(id, props)).toBeNull();
  });

  it('does not crash on bad props', () => {
    for (const props of [null, undefined, [], 7]) {
      expect(drawnRefusal('path-morph', props)).toBeNull();
    }
  });
});

const film = (props: Record<string, unknown>): Composition => ({
  canvas: { width: 1080, height: 1920, fps: 30, frames: 90 },
  safe: { top: 100, bottom: 100, left: 50, right: 50 },
  fonts: [],
  sources: [], cues: [],
  tracks: [{ id: 't', clips: [{ id: 'w', component: 'write-on', from: 0,
    to: 89, props }] }],
} as unknown as Composition);

const stage = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wo-'));
const run = (props: Record<string, unknown>) =>
  prepare(film(props), import.meta.dirname, stage());

describe('a write-on writes its own word, at the last door', () => {
  const text = { text: 'Dubai', lang: 'en' };

  it('passes the word shaped by our shaper', async () => {
    await expect(checkOutlines(film({ text, ...propsOf(DUBAI) })))
      .resolves.toBeUndefined();
  });

  it('refuses a made-up outline', async () => {
    await expect(run({ text, ...propsOf(DUBAI), outline: CUP }))
      .rejects.toThrow(WHY);
  });

  it('refuses another word\'s outline', async () => {
    await expect(run({ text: { text: 'Cup', lang: 'en' },
      ...propsOf(DUBAI) })).rejects.toThrow(WHY);
  });
});
