// Rendered tests for what surrounds the components: motion blur,
// supersampling, alpha sequences and video, a canvas drawing.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { rgbBytes } from '../src/media';
import { open, similarity, signature, skipReason } from './rendered-kit';

const reason = skipReason();
const FONTS = [['plex', 'en', 400, 'IBMPlexSans-Regular'],
  ['plex', 'en', 700, 'IBMPlexSans-Bold'],
  ['plex-ar', 'ar', 400, 'IBMPlexSansArabic-Regular'],
  ['plex-ar', 'ar', 700, 'IBMPlexSansArabic-Bold']].map(
  ([id, lang, weight, f]) => ({ id, lang, weight,
    file: `assets/fonts/${f}.woff2`, scale: 1 }));

const base = (sources: object[], clips: object[], extra: object = {}) => ({
  canvas: { width: 1080, height: 1920, fps: 30, frames: 60 },
  safe: { top: 269, bottom: 672, left: 65, right: 65 },
  fonts: FONTS, sources, tracks: [{ id: 'main', clips }], ...extra,
});

const px = (rgb: Uint8Array, x: number, y: number, w = 1080) =>
  [0, 1, 2].map((k) => rgb[(y * w + x) * 3 + k] as number);

/** Rows that hold any bright pixel: the vertical extent of the ink. */
function extent(rgb: Uint8Array, w = 1080): { top: number; bottom: number } {
  let top = -1;
  let bottom = -1;
  for (let i = 0; i + 2 < rgb.length; i += 3) {
    if ((rgb[i] as number) > 24) {
      const y = Math.floor(i / 3 / w);
      if (top < 0) top = y;
      bottom = y;
    }
  }
  return { top, bottom };
}

const black = { id: 'bg', component: 'glow', from: 0, to: 59,
  props: { intensity: 0, radius: 0.1 } };
const moving = { id: 'm', component: 'headline', from: 0, to: 59, layer: 3,
  props: { text: { text: 'MOVE', lang: 'en' }, size: 200, build: 'line',
    travel: 400, duration: 4, ease: 'linear', y: 0.4 } };

describe.skipIf(reason !== null)('motion blur', () => {
  it('smears a fast element along its path, and only that', async () => {
    const clips = [black, moving];
    const sharp = await open(base([], clips));
    const soft = await open(base([], clips,
      { render: { blurSamples: 8, shutter: 0.9 } }));
    try {
      const [a] = await sharp.capture([2]);
      const [b] = await soft.capture([2]);
      const ea = extent(await rgbBytes(a as Buffer, null));
      const eb = extent(await rgbBytes(b as Buffer, null));
      // At 100 px a frame, a full shutter smears about 100 px more.
      console.log(`blur extent: sharp ${ea.bottom - ea.top} px, `
        + `blurred ${eb.bottom - eb.top} px`);
      expect(eb.bottom - eb.top).toBeGreaterThan(ea.bottom - ea.top + 60);
      const [c] = await sharp.capture([40]);
      const [d] = await soft.capture([40]);
      expect(similarity(await signature(c as Buffer),
        await signature(d as Buffer))).toBeGreaterThan(0.999);
    } finally {
      await sharp.close();
      await soft.close();
    }
  }, 120_000);
});

describe.skipIf(reason !== null)('a changing numeral under blur', () => {
  it('shows exactly one value at every frame of a count', async () => {
    const count = { id: 'n', component: 'counter', from: 0, to: 59,
      layer: 3, props: { to: 2850, size: 200, y: 0.5, duration: 40,
        scrim: 'none' } };
    const sharp = await open(base([], [black, count]));
    const soft = await open(base([], [black, count],
      { render: { blurSamples: 4, shutter: 0.9 } }));
    try {
      for (let f = 0; f < 50; f++) {
        const [a] = await sharp.capture([f]);
        const [b] = await soft.capture([f]);
        const ra = await rgbBytes(a as Buffer, null);
        const rb = await rgbBytes(b as Buffer, null);
        let diff = 0;
        for (let i = 0; i < ra.length; i++) {
          diff += Math.abs((ra[i] as number) - (rb[i] as number));
        }
        expect(diff / ra.length, `frame ${f}`).toBeLessThan(0.02);
      }
    } finally {
      await sharp.close();
      await soft.close();
    }
  }, 240_000);
});

describe.skipIf(reason !== null)('supersampling', () => {
  it('returns the canvas size and stays close to the plain render',
    async () => {
      const clips = [black, { ...moving, props: { ...moving.props,
        duration: 1, travel: 0 } }];
      const one = await open(base([], clips));
      const two = await open(base([], clips, { render: { scale: 2 } }));
      try {
        const [a] = await one.capture([30]);
        const [b] = await two.capture([30]);
        const ra = await rgbBytes(a as Buffer, null);
        const rb = await rgbBytes(b as Buffer, null);
        expect(rb.length).toBe(ra.length);
        let diff = 0;
        for (let i = 0; i < ra.length; i++) {
          diff += Math.abs((ra[i] as number) - (rb[i] as number));
        }
        const mean = diff / ra.length;
        console.log(`supersample 2x: mean absolute difference `
          + `${mean.toFixed(3)} of 255 per channel`);
        expect(mean).toBeLessThan(3);
      } finally {
        await one.close();
        await two.close();
      }
    }, 120_000);
});

describe.skipIf(reason !== null)('alpha sources and a canvas', () => {
  let dir = '';
  beforeAll(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-alpha-'));
    fs.mkdirSync(path.join(dir, 'seq'));
    const disc = 'color=c=red:s=400x400,format=rgba,geq=r=255:g=0:b=0:'
      + "a='if(lt(hypot(X-200,Y-200),150),255,0)'";
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', disc,
      '-frames:v', '6', path.join(dir, 'seq/%05d.png')]);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i',
      `${disc},fps=30`, '-t', '0.3', '-c:v', 'libvpx-vp9', '-pix_fmt',
      'yuva420p', path.join(dir, 'disc.webm')]);
  });
  afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

  const overlay = (id: string) => ({ id: 'o', component: 'overlay', from: 0,
    to: 59, layer: 2, props: { source: id, width: 0.5, loop: true } });
  const under = { id: 'u', component: 'picture', from: 0, to: 59,
    props: { source: 'scene', scrim: 'none' } };
  const scene = { id: 'scene', kind: 'footage',
    path: 'assets/standin/scene.webm' };

  async function shots(src: object) {
    const withIt = await open(base([scene, src],
      [under, overlay((src as { id: string }).id)]));
    const without = await open(base([scene], [under]));
    try {
      const [a] = await withIt.capture([10]);
      const [b] = await without.capture([10]);
      return [await rgbBytes(a as Buffer, null),
        await rgbBytes(b as Buffer, null)];
    } finally {
      await withIt.close();
      await without.close();
    }
  }

  it('composites an image sequence with alpha over the picture', async () => {
    const [a, b] = await shots({ id: 'disc', kind: 'sequence',
      path: path.join(dir, 'seq/%05d.png'), alpha: true });
    const centre = px(a as Uint8Array, 540, 960);
    expect(centre[0]).toBeGreaterThan(240);
    expect(centre[1]).toBeLessThan(15);
    // Inside the overlay's box but outside the disc: the picture shows.
    const corner = px(a as Uint8Array, 540 - 250, 960 - 250);
    expect(corner).toEqual(px(b as Uint8Array, 540 - 250, 960 - 250));
  }, 120_000);

  it('composites a video with alpha over the picture', async () => {
    const [a, b] = await shots({ id: 'vid', kind: 'footage', alpha: true,
      path: path.join(dir, 'disc.webm') });
    const centre = px(a as Uint8Array, 540, 960);
    expect(centre[0]).toBeGreaterThan(200);
    expect(centre[1]).toBeLessThan(60);
    const corner = px(a as Uint8Array, 540 - 250, 960 - 250);
    expect(corner).toEqual(px(b as Uint8Array, 540 - 250, 960 - 250));
  }, 120_000);

  it('draws a canvas component: light at its centre, none at the edge',
    async () => {
      const r = await open(base([], [black, { id: 'g', component: 'glow',
        from: 0, to: 59, layer: 2, props: { x: 0.5, y: 0.5, radius: 0.4,
          intensity: 1, color: '#ffffff' } }]));
      try {
        const [a] = await r.capture([30]);
        const [b] = await r.capture([30]);
        expect((a as Buffer).equals(b as Buffer)).toBe(true);
        const rgb = await rgbBytes(a as Buffer, null);
        expect(px(rgb, 540, 960)[0]).toBeGreaterThan(240);
        expect(px(rgb, 5, 5)[0]).toBeLessThan(5);
        const mid = px(rgb, 540 + 216, 960)[0] as number;
        expect(mid).toBeGreaterThan(20);
        expect(mid).toBeLessThan(220);
      } finally {
        await r.close();
      }
    }, 120_000);
});

