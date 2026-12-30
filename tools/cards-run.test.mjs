// LEDGER 4yg: the whole stage-1 run on recorded stand-ins (USD 0):
// ready with five to show and a spare; a second round when fewer than
// five survive; held, with reasons, when still fewer. And the command.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { standInAsk } from './lib/cards-standin.mjs';
import { preflight, runCards } from './lib/cards-run.mjs';
<<<<<<< HEAD
import { jobsRoot, MODELS, otherOrder, ownOrder, ROOT }
  from './lib/cards-test-kit.mjs';
||||||| merged common ancestors
import { MODELS, otherOrder, ownOrder, ROOT } from './lib/cards-test-kit.mjs';
=======
import { MODELS, otherOrder, ROOT } from './lib/cards-test-kit.mjs';
import { madeOrder } from './lib/made-order.mjs';
>>>>>>> origin/claude/w-fourth-join
import { warnOver } from './lib/size-warn.mjs';

const ownOrder = () => madeOrder().order;
const { file: ORDER_FILE } = madeOrder();

const MOVES = 'Arrival: nothing, phone same. Pointer: nothing, phone same. '
  + 'Hover: nothing, phone same. Press: nothing, phone same.';

const d = (o, ask) => ({ ask: ask ?? standInAsk(o), models: MODELS,
  job: 'J1', jobsRoot: jobsRoot() });

test('a run is ready: six kept, five shown, one spare, cost 0', async () => {
  const o = ownOrder();
  const r = await runCards(o, d(o));
  assert.equal(r.status, 'ready');
  // one seat loses a card and writes once more (4uc); a typed name is
  // filled by code and a twin goes back, neither is a refusal (5br)
  assert.equal(r.rounds, 2);
  assert.equal(r.kept.length, 6);
  assert.equal(r.shown.length, 5);
  assert.ok(r.spare && !r.shown.includes(r.spare));
  assert.equal(r.costUsd, 0);
  assert.equal(r.drafted, 16);
  assert.ok(r.kept.every((k) => /Nakhla - /.test(k.filled.idea)
    || /Nakhla - /.test(k.filled.lead)), 'facts filled by code');
  assert.deepEqual(r.reasons, []);
});

test('fewer than five survive: two remakes, then a matter for the team '
  + 'reasons', async () => {
  const o = ownOrder();
  let calls = 0;
  const ask = async (q) => {
    if (/## Your lens/.test(q.task)) {
      calls += 1;
      return { text: JSON.stringify({ cards: Array(4).fill({ idea: 'x',
        firstScreen: 'y', headline: 'z', lead: 'w', look: 'v', motion: MOVES,
        suits: 'film',
        sectorPattern: 't' }) }), costUsd: 0, model: q.model };
    }
    return standInAsk(o)(q);
  };
  const r = await runCards(o, d(o, ask));
  assert.equal(calls, 9, 'the writing and two remakes, no more');
  assert.equal(r.rounds, 3);
  assert.match(r.reasons[0], /matter for the team/);
  assert.ok(r.gateDropped.every((x) => x.draft.headline), 'drafts kept');
  assert.equal(r.status, 'held');
  assert.deepEqual(r.shown, []);
  assert.match(r.reasons[0], /0 of 36 cards survived; 5 are needed/);
  assert.ok(r.reasons.length > 1);
});

test('the rounds are one run\'s own: a later run writes again', async () => {
  const o = ownOrder();
  let calls = 0;
  const ask = async (q) => {
    if (!/## Your lens/.test(q.task)) return standInAsk(o)(q);
    calls += 1;
    return { text: JSON.stringify({ cards: [] }), costUsd: 0,
      model: q.model };
  };
  const deps = d(o, ask);
  await runCards(o, deps);
  const first = calls;
  assert.ok(first > 0);
  await runCards(o, deps);
  assert.equal(calls, first * 2, 'no count carries over to block it');
});

test('a writer failing in round one is asked once more with why', async () => {
  const o = ownOrder();
  let first = true;
  const ask = async (q) => {
    if (first && /brand-led/.test(q.task)) {
      first = false;
      throw new Error('network');
    }
    return standInAsk(o)(q);
  };
  const r = await runCards(o, d(o, ask));
  assert.ok(r.seats.some((s) => s.error === 'network'));
  assert.equal(r.rounds, 2);
  assert.equal(r.status, 'ready');
  assert.ok(r.seats.some((s) => s.round === 2 && s.lens === 'brand-led'));
});

test('the same run serves another order', async () => {
  const o = otherOrder();
  const r = await runCards(o, d(o));
  assert.ok(['ready', 'held'].includes(r.status));
  warnOver('the run\'s sheet', r.sheetBytes, 8192);
});

test('preflight lists every call and a worst case of three rounds', () => {
  const p = preflight(ownOrder(), MODELS);
  // the five of the round, then the review (5br, 4ty)
  assert.deepEqual(p.calls.slice(5).map((c) => c.call), [
    'rule read (all cards)', 'rule read (changed)',
    'rule read (last, whole)', 'corrections (writers)', 'score again']);
  for (const c of p.calls.slice(0, 5)) {
    assert.ok(c.tokens > 20_000, `${c.call} ${c.tokens}`);
  }
  assert.ok(Math.abs(p.oneRoundUsd - p.calls.reduce((n, c) => n + c.usd, 0))
    < 1e-3);
  assert.equal(Math.round(p.worstCaseUsd * 1e3), Math.round(
    p.oneRoundUsd * 3e3));
});

// the command opens a store beside the order it is given: a copy's
const filed = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cr-order-'));
  const file = path.join(dir, 'order.json');
  fs.copyFileSync(path.join(ROOT, 'jobs/mubinflow-ae-site/order.json'), file);
  return file;
};

const cli = (...a) => {
  try {
    return execFileSync(process.execPath, ['tools/visual-flow.mjs',
<<<<<<< HEAD
      'cards', filed(), ...a],
    // a copy of our order is read; what the run files goes to a temp folder
    { cwd: ROOT, encoding: 'utf8', env: { ...process.env,
      MF_JOBS_ROOT: jobsRoot() } });
||||||| merged common ancestors
      'cards', 'jobs/mubinflow-ae-site/order.json', ...a],
    { cwd: ROOT, encoding: 'utf8' });
=======
      'cards', ORDER_FILE, ...a],
    { cwd: ROOT, encoding: 'utf8' });
>>>>>>> origin/claude/w-fourth-join
  } catch (e) { return String(e.stdout); }
};

test('the command: preflight, rehearse (filed), and no paid run without '
  + 'its flag and a job number', () => {
  assert.match(cli('--preflight'), /"oneRoundUsd"/);
  const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'cr-')),
    'r.json');
  assert.match(cli('--rehearse', '--out', out), /^READY: 6 cards kept of 16/);
  const rec = JSON.parse(fs.readFileSync(out, 'utf8'));
  assert.equal(rec.mode, 'rehearsal');
  assert.equal(rec.costUsd, 0);
  assert.match(cli(), /usage: .*--preflight \| --rehearse \| --paid/);
  assert.match(cli('--paid'), /REFUSED: a paid run needs --job-number/);
});

test('the writer call is filed once, on the kept card, not in its words',
  async () => {
    const o = ownOrder();
    const ask = async (q) => ({ ...await standInAsk(o)(q), callId: 'c-1' });
    const r = await runCards(o, d(o, ask));
    assert.ok(r.kept.every((k) => k.planCallId === 'c-1'));
    assert.ok(r.kept.every((k) => !('planCallId' in k.filled)));
  });
