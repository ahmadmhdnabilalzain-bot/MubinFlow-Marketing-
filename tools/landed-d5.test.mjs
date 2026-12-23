import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (p) => fs.readFileSync(p, 'utf8');
const DEEPENED = {
  'marketing-analyst': [
    'frameworks/sql-and-bigquery.md',
    'playbooks/experiment-analysis.md',
    'frameworks/cohort-ltv-funnel.md',
    'frameworks/chart-choice.md',
    'playbooks/tracking-audit.md',
  ],
  copywriter: [
    'playbooks/landing-page-copy.md',
    'playbooks/product-descriptions.md',
    'playbooks/paid-ad-copy.md',
    'playbooks/email-and-whatsapp.md',
    'playbooks/social-captions.md',
    'frameworks/voice-of-customer.md',
  ],
};

test('deepened files hold Choosing, sources and stay under 300 lines', () => {
  for (const [pack, files] of Object.entries(DEEPENED)) {
    const sources = read(`skills/${pack}/sources.md`);
    for (const f of files) {
      const t = read(`skills/${pack}/${f}`);
      assert.match(t, /^## Choosing/m, `${pack}/${f} lacks Choosing`);
      const ids = [...new Set(t.match(/S124\d\d/g) ?? [])];
      assert.ok(ids.length > 0, `${pack}/${f} cites no D5 source`);
      for (const id of ids) {
        assert.ok(sources.includes(`## ${id}`), `${id} missing in sources`);
      }
      assert.ok(t.split('\n').length <= 300, `${pack}/${f} over 300 lines`);
    }
  }
});

test('score tables exist for both packs with every score 0 to 3', () => {
  for (const pack of Object.keys(DEEPENED)) {
    const t = read(`docs/assessment/depth/${pack}.md`);
    const rows = t.split('\n').filter((l) => /^- [0-3] /.test(l));
    assert.ok(rows.length > 50, `${pack}: too few rows`);
    assert.ok(!/^- [4-9] /m.test(t));
  }
});

test('evals: 3+ per file, half expert, a third selection', () => {
  for (const pack of Object.keys(DEEPENED)) {
    const t = read(`evals/${pack}/d5-questions.md`);
    const qs = t.split(/^### Q/m).slice(1);
    const need = DEEPENED[pack].length * 3;
    assert.ok(qs.length >= need, `${pack}: ${qs.length} questions`);
    const expert = qs.filter((q) => /^\d+ \(.*expert/.test(q)).length;
    const sel = qs.filter((q) => /^\d+ \(.*selection/.test(q)).length;
    assert.ok(expert * 2 >= qs.length, `${pack}: too few expert`);
    assert.ok(sel * 3 >= qs.length, `${pack}: too few selection`);
    for (const q of qs) assert.match(q, /Expected:/);
  }
});

test('edge: no question key is empty', () => {
  for (const pack of Object.keys(DEEPENED)) {
    const t = read(`evals/${pack}/d5-questions.md`);
    const keys = t.split('Expected:').slice(1);
    assert.ok(keys.length > 0, `${pack}: no key`);
    for (const k of keys) {
      const text = k.split(/\n\s*\n|^File:|^###/m)[0].trim();
      assert.ok(text.length > 0, `${pack}: an empty key`);
    }
  }
});
