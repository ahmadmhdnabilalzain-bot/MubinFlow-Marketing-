// What the client's record keeps once a month is delivered (rule 4vy).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { socialMemory } from './lib/social-order-memory.mjs';

const piece = (id, kind) => ({ id, kind, platform: 'instagram',
  day: '2026-12-28', picture: 'Loaves on marble',
  caption: { en: 'Fresh bread.', ar: '' } });

test('the story beside a piece is not filed as a second writing',
  async () => {
    const base = fs.mkdtempSync(path.join(os.tmpdir(), 'som-'));
    const read = [];
    const mem = socialMemory({ on: true, base, dir: () => base,
      written: (_c, _o, id) => {
        read.push(id);
        if (id !== 'p1') throw new Error(`no writing for ${id}`);
        return piece('p1', 'post');
      } });
    await mem.delivered('c', 'o1', [piece('p1', 'post'),
      piece('p1-story', 'story')]);
    assert.deepEqual(read, ['p1']);
  });
