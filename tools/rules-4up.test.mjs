// LEDGER 4up: sessions run lean. Each rule is a small checker over the
// real file; the test runs it on the real file (must pass) and on a
// copy with the rule removed or broken (must fail).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const read = (f) => fs.readFileSync(f, 'utf8');
const flat = (t) => t.replace(/\*/g, '').replace(/\s+/g, ' ');
const MAX_HANDOVER = 250;

const MUST = [
  /up to 30 \(4vd\)/,
  /independent review worker[^.]*\(`docs\/briefs\/w-review\.md`, 4vd\)/,
  /every 15 to 20 minutes \(4up\)/,
  /worker reads its brief only, not `HANDOVER\.md` or `LEDGER\.md`/,
  /Read your brief, not `HANDOVER\.md` or `LEDGER\.md`/,
];
const MUST_NOT = [/up to 6\b/, /up to 20 \(4uz\)/, /every 5 minutes/];

export const claudeProblems = (text) => {
  const t = flat(text);
  return [...MUST.filter((p) => !p.test(t)).map((p) => `missing ${p}`),
    ...MUST_NOT.filter((p) => p.test(t)).map((p) => `found ${p}`)];
};

export const handoverProblems = (text) => {
  const n = text.split('\n').length;
  return n > MAX_HANDOVER ? [`HANDOVER.md has ${n} lines`] : [];
};

test('4up: CLAUDE.md says 20 sessions, 15 to 20 minutes, brief only', () => {
  assert.deepEqual(claudeProblems(read('CLAUDE.md')), []);
});

test('4up: a CLAUDE.md with the rule removed or old is refused', () => {
  const c = read('CLAUDE.md');
  assert.ok(claudeProblems(c.replace('up to 30 (4vd)',
    'up to 20 (4uz)')).length);
  assert.ok(claudeProblems(c.replace('up to 30 (4vd)', 'up to 6')).length);
  assert.ok(claudeProblems(c.replace('up to 30 (4vd)',
    'up to 6 (4up)')).length);
  assert.ok(claudeProblems(c.replace('15\n   to 20 minutes (4up)',
    '5\n   minutes')).length);
  assert.ok(claudeProblems(c.replace('independent review worker',
    'review worker')).length);
  assert.ok(claudeProblems(c.replace(/Read your brief, not/,
    'Read the notes, not')).length);
  assert.ok(claudeProblems(c.replace('A worker reads its brief only',
    'A worker reads everything')).length);
});

test('4up: HANDOVER.md holds the current state only (250 lines)', () => {
  assert.deepEqual(handoverProblems(read('HANDOVER.md')), []);
  assert.ok(handoverProblems('x\n'.repeat(MAX_HANDOVER + 1)).length);
  assert.ok(read('docs/history/handover-archive.md')
    .includes('START HERE (19 December 2026, 15:20 UTC'));
});

// 4uq: every brief added on or after 2026-12-20 carries lean-rules.md.
import { execFileSync } from 'node:child_process';
const RULE_DATE = '2026-12-20';
const EARLIER = [
  'w-i-product-names',
  'w-k-ui-bans-2',
  'w-k-ui-bans-3',
  'w-lib-units',
  'w-loop',
  'w-n-card-bans',
  'w-n-logo-bans',
  'w-pool',
  'w-rules-register',
  'w-t-same-brief',
  'w-y-done-gate',
  'w-z-workflow-gaps',
];
const EXCEPTIONS = {
  'w-lean.md': 'written before the rule; it is the brief that creates it',
  ...Object.fromEntries(EARLIER.map((n) => [`${n}.md`,
    'added on 20 December, before 4uq'])),
};

export const briefProblems = (name, text, added) => {
  if (!name.startsWith('w-') || EXCEPTIONS[name]) return [];
  if (!added || added < RULE_DATE) return [];
  return text.includes('lean-rules.md')
    ? [] : [`${name}: no mention of lean-rules.md`];
};

const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim();
// A shallow clone (CI's default) makes every file look added at the
// boundary commit, so a file's date is trusted only on full history;
// on a shallow one the fixed list of briefs older than the rule decides.
const SHALLOW = git('rev-parse', '--is-shallow-repository') === 'true';
const OLD = new Set(JSON.parse(fs.readFileSync(
  'tools/lib/briefs-before-4uq.json', 'utf8')).briefs);
const addedOn = (f) => (SHALLOW && OLD.has(path.basename(f))
  ? '2026-12-19'
  : git('log', '--diff-filter=A', '--format=%cs', '--', f)
    .split('\n').pop());

test('4uq: every new w- brief mentions lean-rules.md', () => {
  const bad = [];
  for (const n of fs.readdirSync('docs/briefs')) {
    if (!n.endsWith('.md')) continue;
    const f = `docs/briefs/${n}`;
    bad.push(...briefProblems(n, read(f), addedOn(f)));
  }
  assert.deepEqual(bad, []);
  assert.equal(briefProblems('w-x.md', 'no rules', RULE_DATE).length, 1);
  assert.equal(briefProblems('w-x.md', 'see lean-rules.md',
    RULE_DATE).length, 0);
  assert.equal(briefProblems('w-x.md', 'old', '2026-12-19').length, 0);
  assert.equal(briefProblems('w-lean.md', 'x', RULE_DATE).length, 0);
});
