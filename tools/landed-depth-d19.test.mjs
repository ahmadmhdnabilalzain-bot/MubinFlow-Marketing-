// Proves the D19 depth work landed: Choosing sections, sources, evals.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const rd = (p) => readFileSync(p, 'utf8');
const QR = 'skills/quality-reviewer/';
const GR = 'skills/gulf-reader/';
const QR_FILES = [
  'frameworks/judge-calibration', 'frameworks/accessibility-rows',
  'frameworks/website-standard', 'frameworks/sampling-power',
  'frameworks/severity-and-the-budget', 'frameworks/the-critique',
  'frameworks/independence', 'playbooks/hold-or-release',
].map((f) => QR + f + '.md');
const GR_FILES = [
  'frameworks/numerals-and-dates', 'frameworks/names-and-transliteration',
  'frameworks/ramadan-and-eid-tone',
  'frameworks/register-by-audience-and-channel',
  'frameworks/attested-usage',
].map((f) => GR + f + '.md');

test('each deepened file has a Choosing section', () => {
  for (const f of [...QR_FILES, ...GR_FILES])
    assert.match(rd(f), /^## Choosing/m, f);
});

test('own source ids exist in each pack', () => {
  const qr = rd(QR + 'sources.md');
  for (let i = 13800; i <= 13816; i++)
    assert.match(qr, new RegExp(`^## S${i}$`, 'm'), `S${i}`);
  const gr = rd(GR + 'sources.md');
  for (let i = 13800; i <= 13804; i++)
    assert.match(gr, new RegExp(`^## S${i}$`, 'm'), `S${i}`);
});

test('evals hold enough questions and scores exist', () => {
  const n = (p) => (rd(p).match(/^### Q/gm) || []).length;
  assert.ok(n('evals/quality-reviewer/d19-questions.md') >= 24);
  assert.ok(n('evals/gulf-reader/d19-questions.md') >= 15);
  for (const p of ['quality-reviewer', 'gulf-reader'])
    assert.ok(existsSync(`docs/assessment/depth/${p}.md`));
});
