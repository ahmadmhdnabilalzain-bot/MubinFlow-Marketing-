// One document read through the road a client's file takes: read from
// disk, then its sheet written and checked by the two seats. The model is
// stood in for; everything else is the real code.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { readFileText, sheetAsk } from './lib/document-read.mjs';
import { sheetOf } from './lib/document-sheet.mjs';

test('a document is read and each seat asks on its own model', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'doc-read-'));
  const file = path.join(dir, 'offer.txt');
  fs.writeFileSync(file, 'Qamar Test Bakery sells date bread in Sharjah.');
  try {
    const read = await readFileText(file);
    assert.match(read.text, /date bread/);
    const asked = [];
    // the writer, then the checker, each in its own shape
    const call = async (q) => { asked.push(q.model);
      return { text: asked.length === 1 ? '{"facts":[],"leftOut":[]}'
        : '{"lost":[],"wrong":[],"leftOut":[]}' }; };
    await sheetOf({ ask: (q) => sheetAsk(q, call), name: read.name,
      text: read.text, doc: 'd1', kind: 'file' });
    assert.deepEqual(asked, ['claude-opus-5-6', 'claude-sonnet-5-6']);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
