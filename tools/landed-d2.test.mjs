import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const PACKS = ['account-manager', 'client-onboarding'];
const DEEPENED = {
  'account-manager': ['library/g8/client-satisfaction.md',
    'frameworks/working-with-pm.md', 'library/g8/renewal.md'],
  'client-onboarding': ['frameworks/setup-domain-email.md',
    'frameworks/setup-google.md', 'frameworks/setup-meta.md'],
};

test('D2 each pack has a depth score table', () => {
  for (const p of PACKS) {
    const t = read(`docs/assessment/depth/${p}.md`);
    assert.match(t, /Totals: \d+ at 0/);
    for (const f of DEEPENED[p]) assert.ok(t.includes(`- ${f}`), f);
  }
});

test('D2 deepened files have Choosing, a trap list and a date', () => {
  for (const p of PACKS) {
    for (const f of DEEPENED[p]) {
      const t = read(`skills/${p}/${f}`);
      assert.match(t, /^## .*Choosing|^## 9\. Choosing|Choosing:/m, f);
      assert.match(t, /Verified: 2026-12-1[2-4]/, f);
      assert.ok(t.split('\n').length <= 300, `${f} over 300 lines`);
    }
  }
});

test('D2 evals: at least 3 questions per deepened file', () => {
  for (const p of PACKS) {
    const t = read(`evals/${p}/d2-questions.md`);
    for (const f of DEEPENED[p]) {
      const n = t.split('\n').filter((l) => l === `File: ${f}`).length;
      assert.ok(n >= 3, `${f} has ${n} questions`);
    }
    assert.ok(/\(selection\)/.test(t) && /\(expert\)/.test(t));
  }
});

test('D2 sources S12156 and S12172 are cited', () => {
  assert.ok(read('skills/client-onboarding/sources.md').includes('## S12156'));
  assert.ok(read('skills/account-manager/sources.md').includes('## S12172'));
});

test('D2 scripts exist with tests', () => {
  for (const f of ['skills/account-manager/scripts/renewal-calendar']) {
    assert.ok(existsSync(new URL(`../${f}.mjs`, import.meta.url)));
    assert.ok(existsSync(new URL(`../${f}.test.mjs`, import.meta.url)));
  }
});
