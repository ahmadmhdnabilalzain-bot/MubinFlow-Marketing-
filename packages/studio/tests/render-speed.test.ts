// The faster render must be the same picture: frames from the fast
// path equal Playwright's own screenshot path pixel for pixel, joined
// in order at any worker count, and a final's file hash does not move
// with the worker count. Rendered tests: skipped without Chromium.
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { averageFast } from '../src/average';
import { probe, averagePngs } from '../src/media';
import { prepare } from '../src/prepare';
import { decodePng } from '../src/pngcodec';
import { readComposition, renderFile } from '../src/render';
import { openRenderer } from '../src/renderer';
import { skipReason } from './rendered-kit';
import { piece, ROOT } from './render-fixture';

const reason = skipReason();
if (reason) console.warn(`render-speed tests skipped: ${reason}`);

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'speed-'));

function write(raw: unknown): string {
  const f = path.join(tmp(), 'piece.json');
  fs.writeFileSync(f, JSON.stringify(raw));
  return f;
}

async function frames(
  raw: unknown, workers: number, opts: { reference?: boolean } = {},
  which = [0, 3, 12, 20, 25, 39],
): Promise<Buffer[]> {
  const c = readComposition(write(raw));
  const stage = tmp();
  const r = await openRenderer(await prepare(c, ROOT, stage), stage,
    workers, opts);
  try { return await r.capture(which); } finally { await r.close(); }
}

const pixels = (b: Buffer) => Buffer.from(decodePng(b).rgba);
const sha = (f: string) => crypto.createHash('sha256')
  .update(fs.readFileSync(f)).digest('hex');

describe.skipIf(reason !== null)('the faster render', () => {
  it('draws the same pixels as the reference screenshot path',
    async () => {
      const fast = await frames(piece(), 2);
      const ref = await frames(piece(), 2, { reference: true });
      expect(fast).toHaveLength(ref.length);
      fast.forEach((png, i) => {
        expect(pixels(png).equals(pixels(ref[i] as Buffer)),
          `frame ${i}`).toBe(true);
      });
    }, 180_000);

  it('draws the same pixels at twice the internal scale', async () => {
    const o = { scale: 2, blurSamples: 2 };
    const fast = await frames(piece(o), 2, {}, [1, 25]);
    const ref = await frames(piece(o), 2, { reference: true }, [1, 25]);
    fast.forEach((png, i) => {
      expect(pixels(png).equals(pixels(ref[i] as Buffer))).toBe(true);
    });
  }, 180_000);

  it('averages sub-frames to the same bytes as the old averaging',
    async () => {
      const [a, b, c] = await frames(piece({ blurSamples: 1 }), 1, {},
        [1, 2, 3]);
      const shots = [a, b, c] as Buffer[];
      const now = await averageFast(shots, null);
      const was = await averagePngs(shots, null);
      expect(pixels(now).equals(pixels(was))).toBe(true);
    }, 120_000);

  it('joins frames in order, the same at one worker and at four',
    async () => {
      const one = await frames(piece(), 1);
      const four = await frames(piece(), 4);
      one.forEach((png, i) => {
        expect(four[i]?.equals(png), `frame ${i}`).toBe(true);
      });
    }, 180_000);

  it('gives a final the same file hash at one worker and at four',
    async () => {
      const f = write(piece({ frames: 40 }));
      const a = path.join(tmp(), 'one.mp4');
      const b = path.join(tmp(), 'four.mp4');
      await renderFile(f, a, { workers: 1 });
      await renderFile(f, b, { workers: 4 });
      expect(sha(a)).toBe(sha(b));
      expect((await probe(a)).frames).toBe(40);
    }, 240_000);

  it('renders a draft at a lower size, quickly, and the same twice',
    async () => {
      const f = write(piece({ frames: 40 }));
      const a = path.join(tmp(), 'a.mp4');
      const b = path.join(tmp(), 'b.mp4');
      await renderFile(f, a, { workers: 2, draft: 0.5 });
      await renderFile(f, b, { workers: 4, draft: 0.5 });
      const p = await probe(a);
      expect([p.width, p.height, p.frames]).toEqual([540, 960, 40]);
      expect(sha(a)).toBe(sha(b));
    }, 240_000);

  it('gives the same draft file every time with the machine busy',
    async () => {
      const f = write(piece({ frames: 40 }));
      // Another render runs beside, and spinning processes take the
      // cores: a frame taken before something settles would differ.
      const spin = Array.from({ length: 2 }, () => spawn(process.execPath,
        ['-e', 'for(;;){}']));
      const beside = renderFile(f, path.join(tmp(), 'beside.mp4'),
        { workers: 2 });
      try {
        const hashes: string[] = [];
        for (let i = 0; i < 4; i++) {
          const out = path.join(tmp(), `d${i}.mp4`);
          await renderFile(f, out, { workers: i % 2 ? 4 : 2, draft: 0.5 });
          hashes.push(sha(out));
        }
        expect(new Set(hashes).size, hashes.join(' ')).toBe(1);
      } finally {
        spin.forEach((p) => p.kill());
        await beside;
      }
    }, 280_000);
});
