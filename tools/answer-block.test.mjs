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

test('markdown: a 40 to 60 word paragraph under each heading passes', () => {
  assert.deepEqual(answerBlockFaults(`# Title\n\n${ok}\n\n## Part\n\n${ok}`),
    []);
});

test('markdown: too short, too long, a list or nothing fails', () => {
  assert.match(answerBlockFaults(`# T\n\n${w(10)}`)[0], /10 words/);
  assert.match(answerBlockFaults(`# T\n\n${w(70)}`)[0], /70 words/);
  assert.match(answerBlockFaults(`# T\n\n- ${ok}`)[0], /no answer/);
  assert.match(answerBlockFaults(`# T\n\n## U\n\n${ok}`)[0], /no answer/);
  assert.equal(answerBlockFaults(`# T\n\n${w(39)}`).length, 1);
  assert.equal(answerBlockFaults(`# T\n\n${w(61)}`).length, 1);
  assert.deepEqual(answerBlockFaults(`# T\n\n${w(40)}\n\n### Sub\n\nx`), []);
});

test('html: the same rule on h1 and h2', () => {
  assert.deepEqual(answerBlockFaults(`<h1>A</h1><p>${ok}</p><h2>B</h2>`
    + `<p>${ok}</p>`), []);
  assert.equal(answerBlockFaults(`<h1>A</h1><p>${ok}</p><h2>B</h2>`
    + `<p>short</p>`).length, 1);
  assert.deepEqual(answerBlockFaults('plain words, no headings'), []);
});

test('the first screen is exempt: 4 to 7 word headline, 20 to 35 lead', () => {
  const head = 'Healthy smiles for the whole family';
  const lead = w(27);
  assert.deepEqual(answerBlockFaults(`# ${head}\n\n${lead}\n\n## Part\n\n`
    + `${ok}`), []);
  assert.deepEqual(answerBlockFaults(`<h1>${head}</h1><p>${lead}</p>`
    + `<h2>Part</h2><p>${ok}</p>`), []);
  // planted: a heading after the first screen still needs its block
  assert.equal(answerBlockFaults(`# ${head}\n\n${lead}\n\n## Part\n\n`
    + `${w(10)}`).length, 1);
  assert.equal(answerBlockFaults(`# ${head}\n\n${lead}\n\n## Part`)
    .length, 1);
  // planted: a headline of 8 words, or a lead of 19 or 36, is not a
  // first screen and fails as before
  assert.equal(answerBlockFaults(`# ${w(8)}\n\n${lead}`).length, 1);
  assert.equal(answerBlockFaults(`# ${head}\n\n${w(19)}`).length, 1);
  assert.equal(answerBlockFaults(`# ${head}\n\n${w(36)}`).length, 1);
  // a rule starts a new page: its first heading may be a first screen
  assert.deepEqual(answerBlockFaults(`# ${head}\n\n${lead}\n\n---\n\n`
    + `# ${head}\n\n${lead}\n\n## Part\n\n${ok}`), []);
  // planted: only the first heading is exempt
  assert.equal(answerBlockFaults(`# ${head}\n\n${lead}\n\n# ${head}\n\n`
    + `${lead}`).length, 1);
});

test('Arabic is counted on spaces too', () => {
  const ar = Array.from({ length: 45 }, () => 'كلمة').join(' ');
  assert.deepEqual(answerBlockFaults(`# عنوان\n\n${ar}`), []);
});

test('the copywriter carries the rule and has its output checked', async () => {
  const k = assemble('copywriter');
  assert.ok(k.rules.modules.some((m) => m.id === 'seo-geo-answer-blocks'));
  assert.match(k.prefix, /answer block/i);
  const bad = await checkOutput(k, '# Title\n\nToo short.');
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
  assert.match(pageFaults(page('')).join(), /answer block/);
  assert.match(pageFaults(page(`<p>${w(5)}</p>`)).join(), /5 words/);
  assert.deepEqual(pageFaults(page(`<p>${ok}</p>`)), []);
  assert.match(fs.readFileSync('tools/lib/website-build-maker.mjs', 'utf8'),
    /40 to 60 words/);
});
