// The review reads what the site's own code can put on the screen. Our
// runtime bundle and the libraries in it are not the site's words: their
// error lines must not read as claims of the business.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { codeWords } from './lib/page-code-words.mjs';

const LIB = 'const e = "THREE.Matrix4: version 163 is not supported here";';

test('the runtime bundle and vendor files are not read as words', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'words-'));
  for (const f of ['mf-runtime.js', 'mf-en-index.js',
    'mf-en-index.late.js', 'vendor/viewer.min.js']) {
    fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
    fs.writeFileSync(path.join(dir, f), LIB);
  }
  fs.writeFileSync(path.join(dir, 'app.js'),
    'const n = "Guaranteed 40% returns every year";');
  assert.deepEqual(codeWords(dir), ['Guaranteed 40% returns every year']);
});
