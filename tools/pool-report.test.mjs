// The pool report (LEDGER 4vo): one section a service that answers the
// owner's six questions, built from the pool itself. These tests fail
// when a service or a question is missing from the report.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SERVICES, SEGMENTS } from './lib/knowledge-pool.mjs';
import { allReports, renderReport, reportFor, wrap }
  from './lib/pool-report.mjs';

const ASKED = ['What it includes', 'What was upgraded',
  'What it repeats from other services', 'How an agent uses it',
  'What cannot be used'];

/** Faults of a rendered page: a service or a question left out. */
export function pageFaults(page) {
  const out = [];
  for (const s of SERVICES) {
    const at = page.indexOf(`\n## ${s}\n`);
    if (at < 0) { out.push(`no section for ${s}`); continue; }
    const next = page.indexOf('\n## ', at + 4);
    const body = page.slice(at, next < 0 ? undefined : next);
    for (const q of ASKED) {
      if (!body.includes(`### ${q}`)) out.push(`${s}: no "${q}"`);
    }
  }
  return out;
}

const reports = allReports();
const page = renderReport(reports);

test('4vo: every service has a section answering every question', () => {
  assert.deepEqual(pageFaults(page), []);
});

test('4vo: a report carries six segments, five calls and a size', () => {
  assert.equal(reports.length, SERVICES.length);
  for (const r of reports) {
    assert.deepEqual(r.includes.map((s) => s.id), SEGMENTS, r.service);
    assert.equal(r.bytes, r.includes.reduce((a, s) => a + s.bytes, 0));
    assert.equal(r.files, r.includes.reduce((a, s) => a + s.files, 0));
    assert.deepEqual(r.calls.map((c) => c.kind),
      ['make', 'review', 'plan', 'study', 'all']);
    for (const c of r.calls) {
      assert.ok(c.bytes > 0 && c.tokens > 0, `${r.service} ${c.kind}`);
      assert.ok(c.bytes < r.bytes, 'a call is smaller than the pool');
    }
    assert.ok(r.unusable.leftOut.length > 0, 'the left-out reasons');
  }
});

test('4vo: the shared files are counted from the index', () => {
  const r = reportFor('website');
  assert.ok(r.repeated.files > 0 && r.repeated.bytes > 0);
  for (const f of r.repeated.biggest) assert.ok(f.also.length >= 1);
});

test('planted: a page with a service or a question cut is refused', () => {
  const cut = page.replace('\n## seo-geo\n', '\n## seo\n');
  assert.deepEqual(pageFaults(cut), ['no section for seo-geo']);
  const noQ = page.replaceAll('### What cannot be used', '### Other');
  assert.ok(pageFaults(noQ).length >= SERVICES.length);
});

test('4vo: the page keeps to 80 columns and the filed copy exists', () => {
  assert.ok(page.split('\n').every((l) => l.length <= 80));
  assert.deepEqual(wrap('a '.repeat(60), '- ').every((l) => l.length <= 80),
    true);
  const filed = fs.readFileSync(new URL(
    '../docs/verification/pool-report.md', import.meta.url), 'utf8');
  assert.deepEqual(pageFaults(filed), []);
});
