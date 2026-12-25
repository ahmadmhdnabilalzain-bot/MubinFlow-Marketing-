// LEDGER 5di: the five agreed services and nothing else, over every
// tracked file. Planted faults prove each check can fail.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { BANNED, catalogueProblems, fileHits, ROOT, treeHits }
  from './lib/five-services.mjs';

const catalogue = JSON.parse(fs.readFileSync(path.join(ROOT,
  'org/services.json'), 'utf8'));

test('the catalogue sells the five services and no other', () => {
  assert.deepEqual(catalogueProblems(catalogue), []);
});

test('planted: a sixth service or route returns', () => {
  const more = { services: [...catalogue.services, { id: 'conversion' }],
    routes: [...catalogue.routes, { id: 'ugc' }] };
  assert.deepEqual(catalogueProblems(more),
    ['sixth service conversion', 'route ugc']);
});

test('planted: a removed document, pack or name returns', () => {
  const planted = ['"proposal"', 'skills/crm-email/SKILL.md', 'Klaviyo',
    'out-of-home', 'the CLV model', 'service-plan', 'app marketing'];
  for (const text of planted) {
    assert.equal(fileHits('a.md', text).length, 1, text);
  }
  assert.equal(fileHits('org/cost-model.json', '{}').length, 1);
  assert.equal(BANNED.length, 7);
});

test('ad measurement and the agency-only job are not hits', () => {
  assert.deepEqual(fileHits('a.ts', 'conversions, conversion rate, '
    + 'job: "agency-only", attribution, a proposal to the client'), []);
});

// The owner removes such work; keeping it under a label is not removal.
const LABEL = /not\s+a\s+service\s+we\s+sell|advice[\s-]+only/i;
const labelled = (texts) => texts.filter(([, text]) => LABEL.test(text))
  .map(([file]) => file);

test('planted: a file kept under a label', () => {
  assert.deepEqual(labelled([['a.md', 'Advice only for CRM.'],
    ['b.md', 'not a\nservice we sell'], ['c.md', 'We sell no shoots.']]),
  ['a.md', 'b.md']);
});

test('no pack keeps removed work under a label', () => {
  const tracked = execFileSync('git', ['ls-files', 'skills'],
    { cwd: ROOT, encoding: 'utf8' }).split('\n').filter((f) =>
    f.endsWith('.md') && fs.existsSync(path.join(ROOT, f)));
  assert.deepEqual(labelled(tracked.map((f) =>
    [f, fs.readFileSync(path.join(ROOT, f), 'utf8')])), []);
});

test('no tracked file names a removed service', () => {
  const hits = treeHits();
  const files = [...new Set(hits.map((h) => h.file))];
  assert.deepEqual(files, [], `${files.length} files still name removed `
    + `services:\n${hits.map((h) => `${h.file}: ${h.hit}`).join('\n')}`);
});
