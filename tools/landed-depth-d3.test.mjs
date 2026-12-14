// Checks that unit D3 landed (seo-specialist and ai-search depth):
// score tables, Choosing sections, own sources from S12200, evals.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (p) => fs.readFileSync(p, 'utf8');

test('score tables exist for both packs with one line per file', () => {
  for (const pack of ['seo-specialist', 'ai-search']) {
    const t = read(`docs/assessment/depth/${pack}.md`);
    const rows = t.split('\n').filter((l) => l.startsWith('- `'));
    assert.ok(rows.length >= 20, `${pack}: ${rows.length} rows`);
    assert.match(t, /Files: \d+\. At 0 or 1 now: \d+\./);
  }
});

test('deepened files carry a Choosing section and today sources', () => {
  const files = [
    'skills/ai-search/crawlers-and-access.md',
    'skills/ai-search/content-that-gets-cited.md',
    'skills/ai-search/measurement.md',
    'skills/seo-specialist/playbooks/hreflang-pairs.md',
    'skills/seo-specialist/frameworks/core-web-vitals.md',
    'skills/seo-specialist/playbooks/site-move-redirects.md',
  ];
  for (const f of files) {
    const t = read(f);
    assert.match(t, /^## Choosing/m, f);
    assert.match(t, /\[S122\d\d\]/, `${f} cites a D3 source`);
  }
});

test('own sources S12200 onwards carry the retrieval date', () => {
  for (const pack of ['seo-specialist', 'ai-search']) {
    const t = read(`skills/${pack}/sources.md`);
    const ids = [...t.matchAll(/^## (S122\d\d)$/gm)].map((m) => m[1]);
    assert.ok(ids.length >= 5, `${pack}: ${ids.length} sources`);
    for (const part of t.split(/^## S122\d\d$/m).slice(1)) {
      assert.match(part.split(/^## /m)[0], /retrieved: 2026-12-14/);
    }
  }
});

test('evals hold enough questions, expert and selection', () => {
  const files = ['evals/ai-search/d3-questions.md',
    'evals/seo-specialist/d3-questions.md',
    'evals/seo-specialist/d3-questions-2.md',
    'evals/seo-specialist/d3-questions-3.md'];
  const t = files.map(read).join('\n');
  const n = (t.match(/^### Q\d+/gm) || []).length;
  assert.ok(n >= 90, `${n} questions`);
  const exp = (t.match(/\(expert\)/g) || []).length;
  const sel = (t.match(/^### Q\d+ \(selection\)/gm) || []).length;
  assert.ok(exp >= n / 2 - 3, `${exp} expert`);
  assert.ok(sel >= n / 3 - 2, `${sel} selection`);
});
