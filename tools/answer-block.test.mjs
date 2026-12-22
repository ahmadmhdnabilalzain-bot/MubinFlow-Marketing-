process.env.MF_USAGE_SERVICE ??= 'website';
// The answer block under every H1 and H2 (LEDGER 4tc, item 21): the
// check on a writer's output, the copywriter's door module, and the
// build maker's page check. Each rule fails when it is broken.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { answerBlockFaults } from './lib/answer-block-gate.mjs';
import { assemble as assembleRaw, checkOutput } from './lib/model-door.mjs';
// every call names a service (4tz); the website carries every module
const assemble = (r, root, o) => assembleRaw(r, root,
  { service: 'website', ...o });
import { pageFaults } from './lib/website-build-maker.mjs';

const w = (n) => Array.from({ length: n }, (_, i) => `word${i}`).join(' ');
const ok = w(48);

test('markdown: an answer of any length passes: 40 to 60 is an aim', () => {
  for (const n of [1, 10, 39, 48, 61, 700]) {
    assert.deepEqual(answerBlockFaults(`# Title\n\n${w(n)}\n\n## Part\n\n`
      + `${w(n)}`), [], String(n));
  }
});

test('markdown: a list or nothing under a heading fails', () => {
  assert.match(answerBlockFaults(`# T\n\n- ${ok}`)[0], /no answer/);
  assert.match(answerBlockFaults(`# T\n\n## U\n\n${ok}`)[0], /no answer/);
  assert.equal(answerBlockFaults(`# T\n\n${ok}\n\n## Part`).length, 1);
  assert.deepEqual(answerBlockFaults(`# T\n\n${ok}\n\n### Sub\n\nx`), []);
});

test('html: the same rule on h1 and h2', () => {
  assert.deepEqual(answerBlockFaults('<h1>A</h1><p>short</p><h2>B</h2>'
    + `<p>${ok}</p>`), []);
  assert.equal(answerBlockFaults(`<h1>A</h1><p>${ok}</p><h2>B</h2>`
    + '<p></p>').length, 1);
  assert.deepEqual(answerBlockFaults('plain words, no headings'), []);
});

test('Arabic is counted on spaces too', () => {
  const ar = Array.from({ length: 45 }, () => 'كلمة').join(' ');
  assert.deepEqual(answerBlockFaults(`# عنوان\n\n${ar}`), []);
});

test('the copywriter carries the rule and has its output checked', async () => {
  const k = assemble('copywriter');
  assert.ok(k.rules.modules.some((m) => m.id === 'seo-geo-answer-blocks'));
  assert.match(k.prefix, /answer block/i);
  const bad = await checkOutput(k, '# Title');
  assert.ok(bad.some((f) => /answerBlockFaults/.test(f)), bad.join());
  assert.deepEqual(await checkOutput(k, `# Title\n\n${ok}`), []);
  // other seats carry the rule but their output is not judged by it
  assert.equal(assemble('creative-director').checks.some((c) =>
    c.fn === 'answerBlockFaults'), false);
});

test('the build maker refuses a page with no answer block', () => {
  const page = (p) => `<!doctype html><html lang="en" dir="ltr"><head>`
    + `<title>Mubin</title></head><body><main><h1>Clear</h1>${p}`
    + `${'<p>x</p>'.repeat(400)}</main></body></html>\n`;
  assert.match(pageFaults(page('<ul><li>a</li></ul>')).join(),
    /no answer paragraph/);
  assert.deepEqual(pageFaults(page(`<p>${w(5)}</p>`)), []);
  assert.deepEqual(pageFaults(page(`<p>${ok}</p>`)), []);
  assert.match(fs.readFileSync('tools/lib/website-build-maker.mjs', 'utf8'),
    /aim \${BLOCK\[0\]} to/);
});
