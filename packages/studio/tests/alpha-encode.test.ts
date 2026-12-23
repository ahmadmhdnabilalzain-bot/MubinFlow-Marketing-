// Alpha delivery: a lower third on a clear page keeps alpha in frames
// and in both file kinds. Rendered parts skip where Chromium is absent.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import {
  alphaArgs, alphaExtension, checkAlphaOut, probeAlpha,
} from '../src/alpha-encode';
import { decodePng } from '../src/pngcodec';
import { prepare } from '../src/prepare';
import { openRenderer } from '../src/renderer';
import { renderFile } from '../src/render';
import { validateComposition } from '../src/validate';
import { ROOT, skipReason } from './rendered-kit';

const reason = skipReason();
const run = reason ? it.skip : it;
const font = (id: string, lang: string, weight: number, file: string,
  scale = 1) => ({ id, lang, weight, scale,
  file: path.join(ROOT, 'assets/fonts', file) });

function lowerThird(): unknown {
  const frames = 24;
  return {
    canvas: { width: 1080, height: 1920, fps: 30, frames },
    safe: { top: 269, bottom: 672, left: 65, right: 65 },
    fonts: [font('plex', 'en', 400, 'IBMPlexSans-Regular.woff2'),
      font('plex', 'en', 700, 'IBMPlexSans-Bold.woff2'),
      font('plex-ar', 'ar', 400, 'IBMPlexSansArabic-Regular.woff2', 1.17),
      font('plex-ar', 'ar', 700, 'IBMPlexSansArabic-Bold.woff2', 1.17)],
    sources: [],
    tracks: [{ id: 'lt', clips: [{ id: 'lt', component: 'lower-third',
      from: 0, to: frames - 1, layer: 5,
      props: { name: { text: 'Layla Haddad', lang: 'en' },
        role: { text: 'Head of Retail, Dubai', lang: 'en' },
        panel: '#12304a', inFrames: 4 } }] }],
    cues: [],
  };
}

async function frameAt(f: number): Promise<ReturnType<typeof decodePng>> {
  const v = validateComposition(lowerThird());
  if (!v.ok) throw new Error('fixture refused');
  const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'alpha-test-'));
  const pre = await prepare(v.composition, ROOT, stage);
  const r = await openRenderer(pre, stage, 1, { transparent: true });
  try {
    const [png] = await r.capture([f]);
    return decodePng(png as Buffer);
  } finally {
    await r.close();
  }
}

/** Alpha of the top-left pixel of a frame decoded back from a file. */
function cornerAlpha(file: string, n: number): number {
  const dec = file.endsWith('.webm') ? ['-c:v', 'libvpx-vp9'] : [];
  const png = execFileSync('ffmpeg', ['-v', 'error', ...dec, '-i', file,
    '-vf', `select=eq(n\\,${n})`, '-frames:v', '1', '-pix_fmt', 'rgba',
    '-f', 'image2pipe', '-c:v', 'png', '-'], { maxBuffer: 1 << 28 });
  return decodePng(png).rgba[3] as number;
}

describe('alpha delivery, plain parts', () => {
  it('names the file ending of each kind', () => {
    expect(alphaExtension('webm-vp9')).toBe('.webm');
    expect(alphaExtension('prores-4444')).toBe('.mov');
  });
  it('refuses a wrong ending or kind in words', () => {
    expect(() => checkAlphaOut('webm-vp9', 'a.mp4'))
      .toThrow(/writes \.webm files/);
    expect(() => checkAlphaOut('gif' as never, 'a.gif'))
      .toThrow(/unknown alpha kind/);
  });
  it('asks for an alpha pixel format in both kinds', () => {
    expect(alphaArgs('webm-vp9', 30, 'in/%06d.png', 'o.webm'))
      .toContain('yuva420p');
    expect(alphaArgs('prores-4444', 30, 'in/%06d.png', 'o.mov'))
      .toContain('yuva444p10le');
  });
});

describe('alpha delivery, rendered', () => {
  run('empty corners have alpha 0', async () => {
    const img = await frameAt(20);
    const last = (img.width * img.height - 1) * 4 + 3;
    expect(img.rgba[3]).toBe(0);
    expect(img.rgba[last]).toBe(0);
  }, 60000);
  run('text edges have partial alpha', async () => {
    const img = await frameAt(20);
    let partial = 0;
    let full = 0;
    for (let i = 3; i < img.rgba.length; i += 4) {
      const a = img.rgba[i] as number;
      if (a > 0 && a < 255) partial++;
      if (a === 255) full++;
    }
    expect(partial).toBeGreaterThan(200);
    expect(full).toBeGreaterThan(200);
  }, 60000);
  run('WebM VP9 and ProRes 4444 both probe as alpha', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'alpha-file-'));
    const file = path.join(dir, 'c.json');
    fs.writeFileSync(file, JSON.stringify(lowerThird()));
    const kinds = [['webm-vp9', 'o.webm'], ['prores-4444', 'o.mov']] as const;
    for (const [kind, name] of kinds) {
      const out = path.join(dir, name);
      await renderFile(file, out, { workers: 1, transparent: kind,
        skipMeasure: true });
      const p = await probeAlpha(out);
      expect(p.hasAlpha, `${kind}: ${p.pixFmt}`).toBe(true);
      expect(cornerAlpha(out, 15)).toBe(0);
    }
  }, 180000);
});
