// Checks that unit D24 landed (measurement and google-data depth):
// score tables, Choosing sections, own sources from S14300, evals.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (p) => fs.readFileSync(p, 'utf8');

test('score tables exist with one line per file', () => {
  for (const pack of ['measurement', 'google-data']) {
    const t = read(`docs/assessment/depth/${pack}.md`);
    const rows = t.split('\n').filter((l) => l.startsWith('- `'));
    assert.ok(rows.length >= 19, `${pack}: ${rows.length} rows`);
    assert.match(t, /Files: \d+\. At 0 or 1 now: \d+\./);
  }
});

test('deepened files carry a Choosing section and a D24 source', () => {
  const files = [
    'skills/measurement/replay-and-heatmap-consent.md',
    'skills/measurement/event-limits.md',
    'skills/measurement/ga4-recommended-events.md',
    'skills/measurement/clean-rooms-and-tag-gateway.md',
    'skills/measurement/spend-for-target.md',
    'skills/measurement/ga4-bigquery-and-api.md',
    'skills/measurement/ga4-data-settings.md',
    'skills/measurement/offline-events-to-ga4.md',
    'skills/measurement/gtm-server-side.md',
    'skills/measurement/server-side-and-dedup.md',
    'skills/google-data/places-nearby-search.md',
    'skills/google-data/places-text-search.md',
    'skills/google-data/places-terms.md',
    'skills/google-data/youtube-quota.md',
    'skills/google-data/pagespeed-metrics.md',
  ];
  for (const f of files) {
    const t = read(f);
    assert.match(t, /^## Choosing/m, f);
    assert.match(t, /\[S143\d\d\]/, `${f} cites a D24 source`);
  }
});

test('own sources S14300 onwards carry the retrieval date', () => {
  for (const pack of ['measurement', 'google-data']) {
    const t = read(`skills/${pack}/sources.md`);
    const ids = [...t.matchAll(/^## (S143\d\d)$/gm)].map((m) => m[1]);
    assert.ok(ids.length >= 8, `${pack}: ${ids.length} sources`);
    for (const part of t.split(/^## S143\d\d$/m).slice(1)) {
      assert.match(part.split(/^## /m)[0], /retrieved: 2026-12-14/);
    }
  }
});

test('evals hold enough questions, expert and selection', () => {
  const files = ['evals/measurement/d24-questions.md',
    'evals/measurement/d24-questions-2.md',
    'evals/measurement/d24-questions-3.md',
    'evals/google-data/d24-questions.md'];
  const t = files.map(read).join('\n');
  const n = (t.match(/^### Q\d+/gm) || []).length;
  assert.ok(n >= 90, `${n} questions`);
  const exp = (t.match(/\(expert\)/g) || []).length;
  const sel = (t.match(/^### Q\d+ \(selection\)/gm) || []).length;
  assert.ok(exp >= n / 2 - 3, `${exp} expert`);
  assert.ok(sel >= n / 3 - 2, `${sel} selection`);
});
