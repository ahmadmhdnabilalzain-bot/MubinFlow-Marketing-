process.env.MF_USAGE_SERVICE ??= 'website';
// LEDGER 4td: the judging hold stays on and refuses every judge call;
// a seat's drafting (a support reply first) runs under it. Only a step
// named in org/seat-work.json is drafting; anything else is held.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ensureReferences } from './lib/ensure-references.mjs';
import { judgingHeld } from './lib/judging-hold.mjs';
import { main } from './claude-seat.mjs';
import { seatWorkList, seatWorkProblem } from './lib/seat-work.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');

test('4td: the hold is still on', () => {
  assert.equal(judgingHeld(), true);
  const hold = JSON.parse(fs.readFileSync(path.join(ROOT,
    'org/judging-hold.json'), 'utf8'));
  assert.equal(hold.held, true);
});

test('4td: a judge call under the hold is refused', async () => {
  await assert.rejects(() => ensureReferences({ files: [] }),
    /judging is held by the owner/);
});

test('4td: a support draft under the hold runs', async () => {
  assert.deepEqual(await ensureReferences({ files: [] },
    { seatWork: true }), []);
});

test('4td: only a named drafting step passes as seat work', () => {
  assert.equal(seatWorkProblem('reply', 'support-account-manager-r1'),
    null);
  for (const step of ['floor-judge-1', 'support-judge', 'scroll-set',
    'pair-a', 'effects-beat', 'logo-score', 'picture-fit', 'rank-x',
    'support', 'make-hero', '']) {
    assert.notEqual(seatWorkProblem('reply', step), null, step);
  }
  assert.notEqual(seatWorkProblem('', 'support-x'), null);
  assert.notEqual(seatWorkProblem('judge', 'support-x'), null);
});

test('4td: claude-seat refuses a judge step named as seat work, '
  + 'before any model call', async () => {
  const dir = fs.mkdtempSync(path.join(ROOT, 'tmp-seat-'));
  try {
    const task = path.join(dir, 't.md');
    fs.writeFileSync(task, 'x');
    await assert.rejects(() => main(['--model', 'claude-sonnet-5-5',
      '--task', task, '--out', path.join(dir, 'o.md'), '--job',
      'INT-seat-test', '--step', 'floor-judge-1', '--work', 'reply']),
    /seat work refused/);
    // and with no --work at all a judge step is held, as before
    await assert.rejects(() => main(['--model', 'claude-sonnet-5-5',
      '--task', task, '--out', path.join(dir, 'o.md'), '--job',
      'INT-seat-test', '--step', 'support-x']),
    /judging is held by the owner/);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('4td: the list holds only drafting, each with a ledger and why', () => {
  const list = seatWorkList();
  assert.ok(list.length >= 1);
  for (const r of list) {
    assert.ok(r.work && r.stepPrefix && r.ledger && r.why);
    assert.equal(seatWorkProblem(r.work, `${r.stepPrefix}x`), null);
    assert.match(r.stepPrefix, /^[a-z]+(-[a-z]+)*-?$/);
    assert.doesNotMatch(r.stepPrefix, /judg|score|rank|floor|pair|effects/);
  }
});

test('4tz: logo-brief passes only a logo-brief-draft step, no picture', () => {
  assert.equal(seatWorkProblem('logo-brief', 'logo-brief-draft1'), null);
  for (const step of ['logo-route-make', 'logo-brief', 'logo-make-draft1',
    'support-x', 'logo-brief-judge']) {
    assert.notEqual(seatWorkProblem('logo-brief', step), null, step);
  }
  const row = seatWorkList().find((r) => r.work === 'logo-brief');
  assert.deepEqual(row.pool, ['logo-and-identity']);
  assert.doesNotMatch(JSON.stringify(row), /picture-fit|render|image/);
});

test('planted: only claude-seat and ensure-references know seatWork', () => {
  const files = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (['node_modules', '.next', 'dist', 'lab'].includes(e.name)
        || e.name.startsWith('.')) continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.(mjs|ts|tsx)$/.test(e.name)) files.push(p);
    }
  };
  for (const d of ['tools', 'packages', 'apps']) walk(path.join(ROOT, d));
  const users = files.filter((f) => /\bseatWork\b/.test(
    fs.readFileSync(f, 'utf8'))).map((f) => path.relative(ROOT, f)
    .split(path.sep).join('/')).sort();
  assert.deepEqual(users, ['tools/claude-seat.mjs',
    'tools/lib/ensure-references.mjs', 'tools/seat-work.test.mjs']);
});

test('4td, 4rr: a social post draft passes; unnamed work is refused',
  () => {
    assert.equal(seatWorkProblem('social-post', 'social-write'), null);
    assert.equal(seatWorkProblem('social-post', 'social-write-r2'), null);
    // a judge step is held even under the social prefix
    assert.notEqual(seatWorkProblem('social-post', 'social-judge'), null);
    assert.notEqual(seatWorkProblem('social-post', 'social-score-1'),
      null);
    // a prefix that is not social's, and work nobody named
    assert.notEqual(seatWorkProblem('social-post', 'support-x'), null);
    assert.notEqual(seatWorkProblem('social-reel', 'social-write'), null);
    assert.notEqual(seatWorkProblem('', 'social-write'), null);
    const row = seatWorkList().find((r) => r.work === 'social-post');
    assert.deepEqual(row.pool, ['social-content']);
  });

test('4td: website-copy and caption drafts pass; judges and strays '
  + 'do not', () => {
  assert.equal(seatWorkProblem('website-copy', 'web-copy-home'), null);
  assert.equal(seatWorkProblem('caption', 'caption-p1'), null);
  for (const [w, s] of [['website-copy', 'web-copy-judge'],
    ['website-copy', 'caption-p1'], ['website-copy', 'web-build'],
    ['caption', 'caption-score'], ['caption', 'web-copy-home'],
    ['caption', 'social-write'], ['web-copy', 'web-copy-home']]) {
    assert.notEqual(seatWorkProblem(w, s), null, `${w}/${s}`);
  }
  const by = (w) => seatWorkList().find((r) => r.work === w);
  assert.deepEqual(by('website-copy').pool, ['website']);
  assert.deepEqual(by('caption').pool, ['social-content']);
});
