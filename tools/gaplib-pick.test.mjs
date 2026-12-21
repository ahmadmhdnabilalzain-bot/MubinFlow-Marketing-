// Every UI element family the gap-lib units added can be named by an
// order's concept (GAP-LIB-UI's gap closed by LIB-11's picker).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { register } from 'tsx/esm/api';
import { loadPicker } from './lib/pick-catalogues.mjs';

register();
const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..',
  'org', 'element-library');

const families = () => new Set(fs.readdirSync(DIR)
  .filter((f) => f.startsWith('ui-elements-gaplib'))
  .flatMap((f) => {
    const j = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
    return (Array.isArray(j) ? j : j.elements ?? j.records ?? j.entries)
      .map((r) => r.family);
  }));

test('a concept may name every gap-lib element family', async () => {
  const pick = await loadPicker();
  const all = families();
  assert.ok(all.size >= 16, `${all.size} families`);
  for (const elementFamily of all) {
    assert.deepEqual(pick.askProblems({ elementFamily, elementMood: 'calm' },
      'c', ['elementFamily', 'elementMood']), [], elementFamily);
  }
});
