// Checks that unit M11 landed: community and account method files,
// indexes, router items, sources from S11000, 30 or more questions with
// a third at expert depth and 8 or more selection questions, the three
// scripts, and the craft-map counts.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { choose }
  from '../skills/community-manager/scripts/channel-chooser.mjs';
import { capacity }
  from '../skills/account-manager/scripts/capacity-check.mjs';
import { clock }
  from '../skills/account-manager/scripts/approval-clock.mjs';

const read = (p) => fs.readFileSync(p, 'utf8');
const CM = 'skills/community-manager';
const AM = 'skills/account-manager';
const cmFiles = ['posts-pins-and-starters', 'comment-section-tactics',
  'content-formats', 'creators-and-ambassadors-inside',
  'choosing-channel-and-tool', 'filter-lists-by-platform',
  'playbook-run-a-member-content-month', 'worked-examples'];
const amFiles = ['client-crisis-desk', 'capacity-promising',
  'client-workspace', 'choosing-by-client-type', 'choosing-report-format',
  'choosing-scope-option', 'playbook-run-a-client-crisis-desk',
  'worked-examples'];

test('files exist, are linked from their index and under the cap', () => {
  for (const [pack, files] of [[CM, cmFiles], [AM, amFiles]]) {
    const index = read(`${pack}/library/m11/index.md`);
    for (const f of files) {
      const text = read(`${pack}/library/m11/${f}.md`);
      assert.ok(index.includes(`(${f}.md)`), `${f} not in index`);
      assert.ok(text.trimEnd().split('\n').length <= 250, `${f} long`);
    }
  }
});

test('method files carry a Choosing section', () => {
  const methods = [...cmFiles.slice(0, 6).map((f) => `${CM}/library/m11/${f}`),
    ...amFiles.slice(0, 6).map((f) => `${AM}/library/m11/${f}`),
    `${CM}/library/m11/playbook-run-a-member-content-month`,
    `${AM}/library/m11/playbook-run-a-client-crisis-desk`];
  for (const m of methods) {
    assert.match(read(`${m}.md`), /^## Choosing/m, m);
  }
});

test('router items exist and SKILL.md stays within 250 lines', () => {
  for (const pack of [CM, AM]) {
    const skill = read(`${pack}/SKILL.md`);
    assert.ok(skill.includes('library/m11/index.md'), pack);
    assert.ok(skill.trimEnd().split('\n').length <= 250, pack);
  }
});

test('sources S11000 to S11003 are registered', () => {
  const cm = read(`${CM}/sources.md`);
  const am = read(`${AM}/sources.md`);
  assert.match(cm, /^## S11003$/m);
  for (let n = 11000; n <= 11002; n += 1) {
    assert.match(am, new RegExp(`^## S${n}$`, 'm'), `S${n}`);
  }
});

test('30 or more questions, a third expert, 8 or more selection', () => {
  const qs = read('evals/community-manager/m11-questions.md')
    + read('evals/account-manager/m11-questions.md');
  const heads = qs.match(/^### Q\d+.*$/gm);
  assert.ok(heads.length >= 30, `${heads.length}`);
  const expert = heads.filter((h) => h.includes('expert')).length;
  assert.ok(expert * 3 >= heads.length, `${expert} expert`);
  assert.ok(heads.filter((h) => h.includes('selection')).length >= 8);
  assert.ok((qs.match(/^Expected:/gm) || []).length >= heads.length);
});

test('the scripts give the documented answers', () => {
  assert.deepEqual(choose({ who: 'many', search: 'yes', private: 'no',
    fast: 'days', own: 'yes' }).picked, ['forum']);
  assert.equal(capacity({ need: 40, avail: 60, booked: 30 }).verdict,
    'refuse or cut scope');
  assert.equal(clock({ start: '10:00', now: '10:20' }).overdue.length, 1);
  assert.throws(() => clock({ start: '10:00', now: '09:00' }));
});

test('craft maps show no thin or missing topic for these lines', () => {
  const am = read('docs/assessment/craft-map/account-manager.md');
  assert.match(am, /Topics: 65\. Held: 65\. Thin: 0\. Missing: 0\./);
  const cm = read('docs/assessment/craft-map/community-manager.md');
  assert.match(cm, /- Held: 70\n- Thin: 0\n- Missing: 0/);
  assert.ok(cm.includes('library/m11/choosing-channel-and-tool.md'));
});
