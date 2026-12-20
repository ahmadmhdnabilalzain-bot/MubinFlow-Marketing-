// Alpha delivery with sound, and what a failed render leaves behind.
// Needs ffmpeg only; the one browser test skips where there is none.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { chromium } from 'playwright-core';
import {
  encodeAlpha, muxAlphaSound, probeAlpha, type AlphaKind,
} from '../src/alpha-encode';
import { decodePng } from '../src/pngcodec';
import { prepare } from '../src/prepare';
import { openRenderer } from '../src/renderer';
import { renderFile } from '../src/render';
import { validateComposition } from '../src/validate';
import { ROOT, skipReason } from './rendered-kit';

const font = (id: string, lang: string, weight: number, file: string,
  scale = 1) => ({ id, lang, weight, scale,
  file: path.join(ROOT, 'assets/fonts', file) });
const LOWER_THIRD = {
  canvas: { width: 1080, height: 1920, fps: 30, frames: 24 },
  safe: { top: 269, bottom: 672, left: 65, right: 65 },
  fonts: [font('plex', 'en', 400, 'IBMPlexSans-Regular.woff2'),
    font('plex', 'en', 700, 'IBMPlexSans-Bold.woff2'),
    font('plex-ar', 'ar', 400, 'IBMPlexSansArabic-Regular.woff2', 1.17),
    font('plex-ar', 'ar', 700, 'IBMPlexSansArabic-Bold.woff2', 1.17)],
  sources: [],
  tracks: [{ id: 'lt', clips: [{ id: 'lt', component: 'lower-third',
    from: 0, to: 23, layer: 5, props: { name: { text: 'Layla Haddad',
      lang: 'en' }, role: { text: 'Head of Retail, Dubai', lang: 'en' },
    panel: '#12304a', inFrames: 4 } }] }],
  cues: [],
};

const ff = (args: string[]) => execFileSync('ffmpeg', ['-v', 'error', '-y',
  ...args], { maxBuffer: 1 << 28 });

let dir = '';
beforeAll(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'alpha-mux-'));
  // 12 frames of a half-clear red square: alpha 0x40 everywhere
  fs.mkdirSync(`${dir}/f`);
  ff(['-f', 'lavfi', '-i', 'color=c=0xff000040:s=64x64:r=12:d=1,format=rgba',
    `${dir}/f/%06d.png`]);
  ff(['-f', 'lavfi', '-i', 'sine=f=440:d=1', `${dir}/tone.wav`]);
});
afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

function alphaAt(file: string, kind: AlphaKind): number {
  const dec = kind === 'webm-vp9' ? ['-c:v', 'libvpx-vp9'] : [];
  const png = execFileSync('ffmpeg', ['-v', 'error', ...dec, '-i', file,
    '-frames:v', '1', '-pix_fmt', 'rgba', '-f', 'image2pipe', '-c:v', 'png',
    '-'], { maxBuffer: 1 << 28 });
  return decodePng(png).rgba[3] as number;
}

describe('sound muxed into an alpha file keeps the alpha', () => {
  for (const [kind, ext] of [['webm-vp9', '.webm'],
    ['prores-4444', '.mov']] as const) {
    it(`${kind}: picture alpha and a sound stream both survive`, async () => {
      const silent = `${dir}/s-${kind}${ext}`;
      const out = `${dir}/o-${kind}${ext}`;
      await encodeAlpha(kind, 12, `${dir}/f/%06d.png`, silent);
      expect((await probeAlpha(silent)).hasAlpha).toBe(true);
      await muxAlphaSound(kind, silent, `${dir}/tone.wav`, out, 1);
      expect((await probeAlpha(out)).hasAlpha).toBe(true);
      const a = alphaAt(out, kind);
      expect(a).toBeGreaterThan(0x30);
      expect(a).toBeLessThan(0x50);
      const streams = execFileSync('ffprobe', ['-v', 'error',
        '-show_entries', 'stream=codec_type', '-of', 'csv=p=0', out])
        .toString().trim().split('\n').sort();
      expect(streams).toEqual(['audio', 'video']);
    }, 60_000);
  }
});

describe('a failed render leaves nothing behind', () => {
  it('no stage folder and no half-made file when a source is missing',
    async () => {
      const mine = fs.mkdtempSync(path.join(dir, 'tmp-'));
      const keep = process.env.TMPDIR;
      process.env.TMPDIR = mine;
      try {
        fs.writeFileSync(path.join(dir, 'junk.webm'), 'not a film');
        const file = path.join(dir, 'bad.json');
        fs.writeFileSync(file, JSON.stringify({ ...LOWER_THIRD,
          sources: [{ id: 'p', kind: 'footage', path: 'junk.webm' }],
          tracks: [{ id: 't', clips: [{ id: 'c', component: 'picture',
            from: 0, to: 23, props: { source: 'p', scrim: 'none' } }] }] }));
        const out = path.join(dir, 'bad.webm');
        const err = await renderFile(file, out, { workers: 1,
          transparent: 'webm-vp9', skipMeasure: true }).catch((e) => e);
        expect(String(err)).not.toMatch(/composition refused/);
        expect(err).toBeInstanceOf(Error);
        expect(fs.readdirSync(mine)).toEqual([]);
        expect(fs.existsSync(`${out}.video.webm`)).toBe(false);
        expect(fs.existsSync(out)).toBe(false);
      } finally {
        if (keep === undefined) delete process.env.TMPDIR;
        else process.env.TMPDIR = keep;
      }
    }, 60_000);
});

describe.skipIf(skipReason() !== null)('a page that will not open', () => {
  it('does not leave the browser running', async () => {
    const v = validateComposition(LOWER_THIRD);
    if (!v.ok) throw new Error(JSON.stringify(v.refusals));
    const stage = fs.mkdtempSync(path.join(dir, 'stage-'));
    const pre = await prepare(v.composition, ROOT, stage);
    const real = chromium.launch.bind(chromium);
    let seen: Awaited<ReturnType<typeof chromium.launch>> | null = null;
    const launch = chromium.launch;
    chromium.launch = (async (o: never) => {
      const b = await real(o);
      b.newPage = (async () => { throw new Error('page refused'); }) as never;
      seen = b;
      return b;
    }) as never;
    try {
      await expect(openRenderer(pre, stage, 2)).rejects.toThrow('page refused');
    } finally {
      chromium.launch = launch;
    }
    expect(seen).not.toBeNull();
    expect(seen!.isConnected()).toBe(false);
  }, 60_000);
});
