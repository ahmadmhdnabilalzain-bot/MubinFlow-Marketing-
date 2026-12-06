// The measuring pass in the page: text is laid out, its words and
// sizes measured, weak grounds and small type refused before render.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { measureComposition } from '../src/measure';
import { prepare } from '../src/prepare';
import { readComposition, renderFile } from '../src/render';
import { openRenderer } from '../src/renderer';
import { skipReason } from './rendered-kit';
import { piece, ROOT, type PieceOptions } from './render-fixture';

const reason = skipReason();
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'measure-'));

function write(raw: unknown): string {
  const f = path.join(tmp(), 'piece.json');
  fs.writeFileSync(f, JSON.stringify(raw));
  return f;
}

async function measure(o: PieceOptions) {
  const c = readComposition(write(piece({ blurSamples: 1, ...o })));
  const stage = tmp();
  const r = await openRenderer(await prepare(c, ROOT, stage), stage, 1);
  try {
    return { found: await measureComposition(r, c),
      boxes: await r.layout(5), arabic: await r.layout(30) };
  } finally { await r.close(); }
}

describe.skipIf(reason !== null)('the measuring pass', () => {
  it('lays out English and Arabic words inside the safe area',
    async () => {
      const { boxes, arabic } = await measure({});
      expect(boxes[0]?.words.map((w) => w.text))
        .toEqual(['Open', 'every', 'day']);
      expect(arabic[0]?.words.map((w) => w.text))
        .toEqual(['مفتوح', 'كل', 'يوم']);
      for (const w of [...(boxes[0]?.words ?? []),
        ...(arabic[0]?.words ?? [])]) {
        expect(w.x).toBeGreaterThanOrEqual(65);
        expect(w.x + w.w).toBeLessThanOrEqual(1080 - 65);
      }
    }, 120_000);

  it('passes white text on a dark photograph', async () => {
    expect((await measure({})).found).toEqual([]);
  }, 120_000);

  it('refuses a weak ground, naming the box and the words',
    async () => {
      const { found } = await measure({
        photo: 'tests/fixtures/bright.jpg', panel: 'none' });
      expect(found.length).toBeGreaterThan(0);
      expect(found[0]?.where).toContain('"Open every day"');
      expect(found[0]?.message).toContain('to 1');
    }, 120_000);

  it('reads a solid panel as the ground when the text has one',
    async () => {
      const { found } = await measure({
        photo: 'tests/fixtures/bright.jpg', panel: 'solid' });
      expect(found).toEqual([]);
    }, 120_000);

  it('refuses type under the smallest size, Arabic too', async () => {
    const c = readComposition(write(piece({ blurSamples: 1 })));
    const stage = tmp();
    const r = await openRenderer(await prepare(c, ROOT, stage), stage, 1);
    try {
      const found = await measureComposition(r, c, { minPx: 200 });
      const text = found.filter((f) => f.message.includes('smallest'));
      expect(text.map((f) => f.where).join(' ')).toContain('Open every');
      expect(text.map((f) => f.where).join(' ')).toContain('مفتوح');
    } finally { await r.close(); }
  }, 120_000);

  it('stops a render before any frame when text is refused', async () => {
    const out = path.join(tmp(), 'x.mp4');
    const f = write(piece({ photo: 'tests/fixtures/bright.jpg',
      panel: 'none' }));
    await expect(renderFile(f, out, { workers: 1 }))
      .rejects.toThrow('text refused before render');
    expect(fs.existsSync(out)).toBe(false);
  }, 120_000);
});
