// Review of the film code: a film is encoded at 1080p or 720p only
// (5ay). Stills from the same composition keep the size they need.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { renderFile } from '../src/render';
import { canvasSchema } from '../src/schema';
import { ROOT } from './rendered-kit';

const composition = (width: number, height: number) => ({
  canvas: { width, height, fps: 30, frames: 24 },
  safe: { top: 100, bottom: 100, left: 100, right: 100 },
  fonts: [{ id: 'plex', lang: 'en', weight: 400, scale: 1,
    file: path.join(ROOT, 'assets/fonts', 'IBMPlexSans-Regular.woff2') }],
  sources: [],
  tracks: [{ id: 't', clips: [{ id: 'c', component: 'lower-third',
    from: 0, to: 23, layer: 5, props: { name: { text: 'Demo Bakery',
      lang: 'en' }, role: { text: 'Fresh daily', lang: 'en' },
    panel: '#12304a', inFrames: 4 } }] }],
  cues: [],
});

describe('a film from a composition', () => {
  it('is not encoded above 1080p', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'film-'));
    const file = path.join(dir, 'c.json');
    fs.writeFileSync(file, JSON.stringify(composition(3840, 2160)));
    await expect(renderFile(file, path.join(dir, 'o.mp4')))
      .rejects.toThrow(/1080p or 720p/);
  });
  it('keeps a canvas that only makes pictures', () => {
    expect(canvasSchema.safeParse(composition(1200, 1200).canvas).success)
      .toBe(true);
  });
});
