// The pieces as rendered: words inside the safe area, nothing brighter
// than #EDEDED, transparency in the delivered file. Skips without
// Chromium.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { probeAlpha } from '../src/alpha-encode';
import { makeTitle } from '../src/titles/make';
import { planOf } from '../src/titles/order';
import { capturePage, frameName } from '../src/titles/frames';
import { pageFor } from '../src/titles/page';
import { safeRect, type Shape } from '../src/titles/rules';
import { decodePng } from '../src/pngcodec';
import { findChromium } from '../src/browser';

// under CI a missing browser fails rather than skips
const run = findChromium() || process.env.CI ? it : it.skip;
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'titles-t-'));
const order = (over: object = {}) => ({ piece: 'card' as const,
  words: 'SEVEN DAYS AT SEA', sub: 'From Ras Al Khaimah',
  brand: { primary: '#1B6FA8', accent: '#FFFFFF' }, style: 'futura' as const,
  shape: '9:16' as Shape, seconds: 1, hits: [0.25, 0.4], ...over });

describe('rendered titles', () => {
  run('keeps every piece\'s words inside the safe area', async () => {
    for (const piece of ['studio-mark', 'card', 'overlay', 'closing'] as const)
      for (const words of ['SAHEL COAST SAILING CLUB', 'نادي ساحل الخليج']) {
        const p = planOf(order({ piece, words, shape: '1:1' }));
        const dir = tmp();
        await capturePage(pageFor(p, 'words'), dir, 1);
        const img = decodePng(fs.readFileSync(
          path.join(dir, frameName(p.frames - 1))));
        const s = safeRect('1:1');
        let out = 0, seen = 0;
        for (let y = 0; y < img.height; y++) {
          for (let x = 0; x < img.width; x++) {
            // the soft shadow is not lettering
            if (img.rgba[(y * img.width + x) * 4 + 3]! < 160) continue;
            seen++;
            if (x < s.x || x > s.x + s.w || y < s.y || y > s.y + s.h) out++;
          }
        }
        expect(seen).toBeGreaterThan(500);
        expect(out, `${piece} ${words}`).toBe(0);
        fs.rmSync(dir, { recursive: true, force: true });
      }
  }, 240_000);

  run('delivers ProRes 4444 with alpha, 24 fps, under #EDEDED', async () => {
    const dir = tmp();
    // two words: the door refuses a length too short to read them
    const made = await makeTitle(order({ shape: '1:1', words: 'SEVEN DAYS',
      sub: undefined, seconds: 2.5, hits: [0.25] }), dir);
    expect(await probeAlpha(made.file)).toMatchObject({ hasAlpha: true });
    const { execFileSync } = await import('node:child_process');
    const info = execFileSync('ffprobe', ['-v', 'error', '-select_streams',
      'v:0', '-show_entries', 'stream=r_frame_rate,pix_fmt', '-of',
      'csv=p=0', made.file]).toString().trim();
    expect(info).toMatch(/^yuva444p1[02]le,24\/1$/);
    const rgb = execFileSync('ffmpeg', ['-v', 'error', '-i', made.file,
      '-vf', 'scale=in_color_matrix=bt709,format=rgb24', '-f', 'rawvideo',
      '-'], { maxBuffer: 1 << 28 });
    let top = 0;
    for (let i = 0; i < rgb.length; i++) top = Math.max(top, rgb[i]!);
    // the codec may move a value by two steps
    expect(top).toBeLessThanOrEqual(0xed + 2);
    fs.rmSync(dir, { recursive: true, force: true });
  }, 240_000);
});
