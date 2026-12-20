// Rendered tests: the file is drawn in Chromium, so they skip where no
// browser or stand-in assets exist (the same rule as the other rendered
// tests).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { renderLottie } from '../../src/lottie/render-lottie';
import { decodePng } from '../../src/pngcodec';
import { rgbBytes } from '../../src/media';
import { open, skipReason } from '../rendered-kit';
import { badge, layer } from './fixtures';

const reason = skipReason();
const FONTS = [['plex', 'en', 400, 'IBMPlexSans-Regular'],
  ['plex', 'en', 700, 'IBMPlexSans-Bold'],
  ['plex-ar', 'ar', 400, 'IBMPlexSansArabic-Regular'],
  ['plex-ar', 'ar', 700, 'IBMPlexSansArabic-Bold']].map(
  ([id, lang, weight, f]) => ({ id, lang, weight,
    file: `assets/fonts/${f}.woff2`, scale: 1 }));

const at = (r: { rgba: Uint8Array; width: number }, x: number, y: number) =>
  [0, 1, 2, 3].map((k) => r.rgba[(y * r.width + x) * 4 + k] as number);

function opaque(r: { rgba: Uint8Array }): number {
  let n = 0;
  for (let i = 3; i < r.rgba.length; i += 4) {
    if ((r.rgba[i] as number) > 200) n++;
  }
  return n;
}

describe('renderLottie refuses what it cannot draw, before a browser', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lottie-big-'));
  afterAll(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const write = (name: string, doc: object) => {
    const f = path.join(tmp, name);
    fs.writeFileSync(f, JSON.stringify(doc));
    return f;
  };
  it('a canvas far larger than a screen is refused in words', async () => {
    const f = write('wide.json', badge({ w: 100000, h: 100000 }));
    await expect(renderLottie({ file: f, outDir: `${tmp}/w` }))
      .rejects.toThrow(/too large|at most/);
    expect(fs.existsSync(`${tmp}/w`)).toBe(false);
  });
  it('a very tall file at a set width is refused, not drawn', async () => {
    const f = write('tall.json', badge({ w: 10, h: 100000 }));
    await expect(renderLottie({ file: f, outDir: `${tmp}/t`, width: 4000 }))
      .rejects.toThrow(/too large|at most/);
  });
  it('a film of absurd length is refused in words', async () => {
    const f = write('long.json', badge({ op: 1e9 }));
    await expect(renderLottie({ file: f, outDir: `${tmp}/l` }))
      .rejects.toThrow(/frames/);
    expect(fs.existsSync(`${tmp}/l`)).toBe(false);
  });
  it('less than one whole frame is refused with a clear message',
    async () => {
      const f = write('short.json', badge({ op: 0.5 }));
      await expect(renderLottie({ file: f, outDir: `${tmp}/s` }))
        .rejects.toThrow(/less than one frame|no whole frame/);
    });
  it('a frames count that is not a whole number names the number',
    async () => {
      const f = write('ok.json', badge());
      await expect(renderLottie({ file: f, outDir: `${tmp}/n`,
        frames: 2.5 })).rejects.toThrow('2.5');
    });
});

describe.skipIf(reason !== null)('renderLottie', () => {
  let dir = '';
  const file = () => path.join(dir, 'badge.json');
  beforeAll(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lottie-in-'));
    fs.writeFileSync(file(), JSON.stringify(badge()));
  });
  afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

  it('writes the frame count the file holds, numbered from 00001',
    async () => {
      const r = await renderLottie({ file: file(), outDir: `${dir}/all` });
      expect([r.count, r.fps, r.width, r.height]).toEqual([60, 30, 400, 400]);
      const names = fs.readdirSync(`${dir}/all`).sort();
      expect(names).toHaveLength(60);
      expect([names[0], names[59]]).toEqual(['00001.png', '00060.png']);
      expect(r.pattern).toBe(`${dir}/all/%05d.png`);
    }, 120_000);

  it('writes alpha PNGs: clear corners, an opaque disc, growing',
    async () => {
      const first = decodePng(fs.readFileSync(`${dir}/all/00001.png`));
      const last = decodePng(fs.readFileSync(`${dir}/all/00060.png`));
      expect([last.width, last.height]).toEqual([400, 400]);
      expect(at(last, 5, 5)[3]).toBe(0);
      expect(at(last, 395, 395)[3]).toBe(0);
      const c = at(last, 200, 200);
      expect(c[0]).toBeGreaterThan(240);
      expect(c[1]).toBeLessThan(15);
      expect(c[3]).toBe(255);
      // half size at the start: a quarter of the area
      expect(opaque(first)).toBeLessThan(opaque(last) * 0.35);
      expect(opaque(first)).toBeGreaterThan(opaque(last) * 0.15);
    });

  it('writes only the frames asked for, at the width asked for',
    async () => {
      const r = await renderLottie({ file: file(), outDir: `${dir}/few`,
        frames: 5, width: 200 });
      expect([r.count, r.width, r.height]).toEqual([5, 200, 200]);
      const png = decodePng(fs.readFileSync(`${dir}/few/00005.png`));
      expect([png.width, png.height]).toEqual([200, 200]);
      expect(fs.readdirSync(`${dir}/few`)).toHaveLength(5);
    }, 120_000);

  it('refuses more frames than the file holds, in words', async () => {
    await expect(renderLottie({ file: file(), outDir: `${dir}/x`,
      frames: 61 })).rejects.toThrow('holds 60');
  });

  it('reports what it could not draw', async () => {
    const f = path.join(dir, 'flat.json');
    fs.writeFileSync(f, JSON.stringify(badge({ layers: [layer({ ty: 4,
      nm: 'cube', ddd: 1, shapes: [] })] })));
    const r = await renderLottie({ file: f, outDir: `${dir}/t`, frames: 1 });
    expect(r.unsupported[0]).toContain('3D layer "cube"');
  }, 120_000);

  it('gives a sequence the overlay clip composites over a plate',
    async () => {
      const r = await renderLottie({ file: file(), outDir: `${dir}/ov`,
        frames: 60 });
      const scene = { id: 'scene', kind: 'footage',
        path: 'assets/standin/scene.webm' };
      const comp = (clips: object[], sources: object[]) => ({
        canvas: { width: 1080, height: 1920, fps: 30, frames: 60 },
        safe: { top: 269, bottom: 672, left: 65, right: 65 },
        fonts: FONTS, sources, tracks: [{ id: 'main', clips }] });
      const plate = { id: 'u', component: 'picture', from: 0, to: 59,
        props: { source: 'scene', scrim: 'none' } };
      const ov = { id: 'o', component: 'overlay', from: 0, to: 59, layer: 2,
        props: { source: 'badge', width: 0.5 } };
      const withIt = await open(comp([plate, ov], [scene, r.source('badge')]));
      const without = await open(comp([plate], [scene]));
      try {
        const [a] = await withIt.capture([59]);
        const [b] = await without.capture([59]);
        const ra = await rgbBytes(a as Buffer, null);
        const rb = await rgbBytes(b as Buffer, null);
        const px = (v: Uint8Array, x: number, y: number) =>
          [0, 1, 2].map((k) => v[(y * 1080 + x) * 3 + k] as number);
        expect(px(ra, 540, 960)[0]).toBeGreaterThan(240);
        expect(px(ra, 540, 960)[1]).toBeLessThan(15);
        // inside the overlay box (540 wide) but outside the disc
        expect(px(ra, 540 - 250, 960 - 250)).toEqual(px(rb, 540 - 250,
          960 - 250));
      } finally {
        await withIt.close();
        await without.close();
      }
    }, 180_000);

  it('leaves no frame of an earlier, longer render in the folder',
    async () => {
      const out = `${dir}/reuse`;
      await renderLottie({ file: file(), outDir: out, frames: 6,
        width: 100 });
      await renderLottie({ file: file(), outDir: out, frames: 2,
        width: 100 });
      expect(fs.readdirSync(out).sort()).toEqual(['00001.png', '00002.png']);
    }, 120_000);

  it('starts at the first frame of the work area, not at frame 0',
    async () => {
      const doc = badge({ ip: 30, op: 90 }) as { layers: { op: number }[] };
      doc.layers[0]!.op = 90;
      const f = path.join(dir, 'late.json');
      fs.writeFileSync(f, JSON.stringify(doc));
      const r = await renderLottie({ file: f, outDir: `${dir}/late`,
        frames: 2, width: 200 });
      expect(r.probe.inFrame).toBe(30);
      const one = decodePng(fs.readFileSync(`${dir}/late/00001.png`));
      // the disc has grown to full size by frame 30: about 3/4 of 200^2
      // is not it; a full 150 radius disc at width 200 fills ~0.39 of
      // the canvas, a half-size one ~0.10
      expect(opaque(one) / (200 * 200)).toBeGreaterThan(0.3);
    }, 120_000);
});
