// The order's client memory at delivery (LEDGER 4vc, 4ul): a story is
// the same piece shared again (worker service `storyOf`), so it has no
// writer's file and is not filed as a second idea. It crashed delivery.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { socialMemory } from './lib/social-order-memory.mjs';

const piece = (id, kind) => ({ id, kind, platform: 'instagram',
  day: '2027-01-04', caption: { en: 'One hook.', ar: 'جملة.' } });

test('delivery files a piece once and skips its story copy', async () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'som-'));
  const read = [];
  const mem = socialMemory({ on: true, base, dir: () => base,
    written: (_c, _o, id) => {
      read.push(id);
      if (id.endsWith('-story')) throw new Error(`no file for ${id}`);
      return { picture: 'a desk at dawn' };
    } });
  await mem.delivered('c', 'o', [piece('p1', 'post'),
    piece('p1-story', 'story')]);
  assert.deepEqual(read, ['p1']);
});
