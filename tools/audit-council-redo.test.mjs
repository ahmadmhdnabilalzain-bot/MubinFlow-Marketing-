import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { keepSuperseded } from './lib/council-redo.mjs';

test('every removed document is kept, none written over another', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cr-'));
  const files = ['a', 'b', 'c'].map((n) => {
    const f = path.join(dir, `${n}.json`);
    fs.writeFileSync(f, n);
    return f;
  });
  const out = path.join(dir, 's');
  keepSuperseded(out, [
    { artifact: 'concept-preview', files: [files[0], files[1]] },
    { artifact: 'concept-preview', files: [files[2]] }], 'T');
  const kept = fs.readdirSync(out).filter((n) => !n.endsWith('records.json'))
    .map((n) => fs.readFileSync(path.join(out, n), 'utf8')).sort();
  assert.deepEqual(kept, ['a', 'b', 'c']);
});
