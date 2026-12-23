// A frame on disk is used again only when it is whole.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { captureMissing } from '../src/resume';

describe('a kept frame', () => {
  it('is drawn again when empty or cut short', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'whole-'));
    fs.writeFileSync(path.join(dir, '000000.png'), '');
    fs.writeFileSync(path.join(dir, '000001.png'),
      Buffer.from('89504e470d0a1a0a0000000d', 'hex'));
    fs.writeFileSync(path.join(dir, '000002.png'), 'PN');
    const asked: number[] = [];
    await captureMissing(dir, 3, async (frames, take) => {
      asked.push(...frames);
      for (const f of frames) await take(Buffer.from(`frame ${f}`));
    });
    expect(asked).toEqual([0, 1, 2]);
    fs.rmSync(dir, { recursive: true, force: true });
  });
});
