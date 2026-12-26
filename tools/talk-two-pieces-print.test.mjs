// A yes is for the print it was given on: another take of the same files
// stays on the piece's talk and passes only on its own look.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { mediaTalk, returnedBy } from './lib/media-talk.mjs';
import { makerWords } from './talk-probes/version-kit.mjs';

test('media-review: a yes on print A passes no print B', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'print-'));
  const order = path.join(dir, 'order.json');
  fs.writeFileSync(order, '{"jobNumber":"J1"}');
  const file = path.join(dir, 'a.png');
  const run = (bytes, verdict) => {
    fs.writeFileSync(file, bytes);
    const text = `Read.\nVerdict: ${verdict}`;
    return mediaTalk({ a: { role: 'creative-director', maker: 'film-editor',
      job: 'J1', order, step: 'pictures', media: [file],
      out: path.join(dir, 'review.md') }, text, returned: returnedBy(text),
    say: async (who, c) => makerWords(c.task) });
  };
  const a = await run('print A', 'pass');
  assert.equal(a.talk.state, 'confirmed');
  const b = await run('print B', 'returned');
  assert.notEqual(b.talk.id, a.talk.id, 'B took up A\'s yes');
  assert.notEqual(b.talk.state, 'confirmed', 'B passed on A\'s yes');
  assert.doesNotMatch(b.line, /confirmed/);
});
