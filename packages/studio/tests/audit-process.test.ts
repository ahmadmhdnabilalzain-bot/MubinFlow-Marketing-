import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import type { AddressInfo } from 'node:net';
import { describe, expect, it } from 'vitest';
import { ChunkEncoder } from '../src/scenes/encode';
import { pageFaults } from '../src/renderer';
import { renderLottie } from '../src/lottie/render-lottie';
import { skipReason } from './rendered-kit';

const tmp = (): string => fs.mkdtempSync(path.join(os.tmpdir(), 'aud-'));
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAA'
  + 'C0lEQVR4nGNggAIAAAkAAftSuKkAAAAASUVORK5CYII=', 'base64');

describe('an encoder that fails', () => {
  it('rejects the caller and leaves nothing unhandled', async () => {
    const loose: unknown[] = [];
    const note = (e: unknown): void => { loose.push(e); };
    process.on('unhandledRejection', note);
    const enc = new ChunkEncoder({ fps: 30, chunkFrames: 100, crf: 23,
      preset: 'no-such-preset' }, tmp());
    const big = Buffer.concat([PNG, Buffer.alloc(4 << 20)]);
    await expect((async () => {
      for (let i = 0; i < 20; i++) await enc.push(big);
      await enc.finish(path.join(tmp(), 'out.mp4'));
    })()).rejects.toThrow('ffmpeg');
    await enc.abort();
    await new Promise((r) => setTimeout(r, 100));
    process.off('unhandledRejection', note);
    expect(loose).toEqual([]);
  }, 30_000);
});

describe('an error thrown in the render page', () => {
  it('is raised to the caller, not thrown from the event', () => {
    let emit: (e: Error) => void = () => undefined;
    const check = pageFaults({ on: (_: string,
      f: (e: Error) => void) => { emit = f; } } as never);
    expect(() => check()).not.toThrow();
    expect(() => emit(new Error('boom'))).not.toThrow();
    expect(() => check()).toThrow('boom');
  });
});

describe('a Lottie file', () => {
  it.skipIf(skipReason() !== null)('draws from its own bytes only',
  async () => {
    let hits = 0;
    const server = http.createServer((_q, res) => { hits += 1; res.end(); });
    await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
    const port = (server.address() as AddressInfo).port;
    const file = path.join(tmp(), 'a.json');
    fs.writeFileSync(file, JSON.stringify({ v: '5.7.0', fr: 30, ip: 0,
      op: 2, w: 64, h: 64, assets: [{ id: 'i', w: 8, h: 8, e: 0, u: '',
        p: `http://127.0.0.1:${port}/x.png` }],
      layers: [{ ty: 2, refId: 'i', ip: 0, op: 2, st: 0, ks: {} }] }));
    // It must have drawn: a run that dies first would fetch nothing too.
    const drawn = await renderLottie({ file, outDir: tmp() });
    expect(drawn.count).toBe(2);
    await new Promise((r) => setTimeout(r, 300));
    server.close();
    expect(hits).toBe(0);
  }, 60_000);
});
