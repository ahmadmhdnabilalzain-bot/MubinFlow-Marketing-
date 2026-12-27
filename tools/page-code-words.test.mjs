// The review reads what the site's own code can put on the screen. A line
// the engine's own source holds is not the site's claim, by content, so it
// holds on any machine; a maker's words are read in any file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { codeWords } from './lib/page-code-words.mjs';
import { bundle, runtimeSource } from './lib/web-bundle.mjs';
import { splitRuntime } from './lib/web-split.mjs';

const claim = (n) => `const n = "Guaranteed ${n}% returns every year";`;
const said = (n) => `Guaranteed ${n}% returns every year`;
const put = (dir, f, text) => {
  fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
  fs.writeFileSync(path.join(dir, f), text);
};
const fresh = () => fs.mkdtempSync(path.join(os.tmpdir(), 'words-'));

/** The runtime as the builder bundles it, three.js and all. */
async function runtime(dir) {
  const code = await bundle(runtimeSource(['layer-stack'], {}, {}, true));
  splitRuntime(dir, 'mf-runtime.js', code.toString(), true);
}

test('the engine\'s own lines are not the site\'s words', async () => {
  const dir = fresh();
  await runtime(dir);
  // nothing recorded anywhere: another machine, a lost disk, a new deploy
  assert.deepEqual(codeWords(dir), []);
});

test('a maker\'s words are read in any file, a bundle too', async () => {
  const dir = fresh();
  await runtime(dir);
  put(dir, 'vendor/x.js', claim(40));
  put(dir, 'mf-own.late.js', claim(50));
  fs.appendFileSync(path.join(dir, 'mf-runtime.late.js'), `;${claim(60)}`);
  assert.deepEqual(codeWords(dir).sort(), [said(40), said(50), said(60)]);
});
