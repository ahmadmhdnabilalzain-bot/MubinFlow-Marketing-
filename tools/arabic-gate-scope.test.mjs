// 4vr: the owner opened the judging hold for the arabic-gate scope
// only, so the seat tier of the Arabic gate runs and nothing else.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { scopeOpen, withScope, SCOPES } from './lib/judging-hold.mjs';

const real = JSON.parse(fs.readFileSync(new URL('../org/judging-hold.json',
  import.meta.url), 'utf8'));

test('4vr: the hold file names the arabic-gate scope and stays held', () => {
  assert.equal(real.held, true);
  const e = real.scopes.find((s) => s.scope === 'arabic-gate');
  assert.equal(e?.lifted_by, 'owner');
  assert.equal(e?.ledger, '4vr');
  assert.ok(SCOPES.includes('arabic-gate'));
});

test('4vr: it opens inside withScope("arabic-gate") only', async () => {
  assert.equal(scopeOpen(), false);
  await withScope('arabic-gate', () => assert.equal(scopeOpen(), true));
  await withScope('door-ab', () => assert.equal(scopeOpen(), true));
  assert.equal(scopeOpen(), false);
});

test('4vr: the gate wraps its seat runs in the scope', () => {
  const src = fs.readFileSync(new URL('./arabic-gate.mjs', import.meta.url),
    'utf8');
  assert.match(src, /withScope\(\s*["']arabic-gate["']/);
});

test('4vr: the seat enters the scope for INT-arabic-gate only', () => {
  const src = fs.readFileSync(new URL('./claude-seat.mjs',
    import.meta.url), 'utf8');
  assert.match(src, /ARABIC_GATE_JOB = "INT-arabic-gate"/);
  assert.match(src, /withScope\("arabic-gate", async \(\) => \{/);
});

const seatArgs = (job, step) => ['--model', 'm', '--task',
  '/nonexistent/task.md', '--out', '/tmp/x', '--job', job, '--step', step];

test('4vr: a gate call passes the hold at ensureReferences', async () => {
  const { main } = await import('./claude-seat.mjs');
  await assert.rejects(
    main(seatArgs('INT-arabic-gate', 'gate-client-x-1')),
    (e) => /references missing/.test(e.message)
      && !/judging is held/.test(e.message));
});

test('4vr: any other seat call is still refused by the hold', async () => {
  const { main } = await import('./claude-seat.mjs');
  for (const [job, step] of [['INT-other', 'gate-client-x-1'],
    ['INT-arabic-gate', 'review-1']]) {
    await assert.rejects(main(seatArgs(job, step)),
      /judging is held by the owner/);
  }
});
