// LEDGER 4st: planted faults, one per problem the gate must catch, and
// the HANDOVER guard.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { recordProblems, gateProblems, handoverProblems, realFs }
  from './lib/done-gate.mjs';

const OUT = 'filed: 2026-12-20\n# pass 3\n# fail 0\n';
const FILES = { 'c.txt': OUT, 'live.txt': 'filed: 2026-12-20\nok\n',
  'ui.txt': 'filed: 2026-12-20\nbans pass\n',
  'door.txt': 'filed: 2026-12-20\nrules version: v7\n',
  'tools/check-ui-bans.mjs': '//' };

function mem(files = FILES) {
  return { existsSync: (p) => p in files,
    readFileSync: (p) => files[p] };
}
const good = () => ({ unit: 'W-X', branch: 'b', sha: 'abc',
  date: '2026-12-20', ledger: ['4st'],
  checks: [{ cmd: 'node --test', output: 'c.txt' }], live: 'live.txt',
  visual: false, review: 'lead, 2026-12-20, read diff', gaps: [],
  status: 'done' });
const withVisual = () => ({ ...good(), visual: true,
  uiBans: 'ui.txt', doorTrace: 'door.txt' });
const has = (ps, re) => ps.some((p) => re.test(p));

test('a complete record has no problems', () => {
  assert.deepEqual(recordProblems(good(), mem()), []);
  assert.deepEqual(recordProblems(withVisual(), mem()), []);
});

test('every missing field is named', () => {
  for (const f of ['unit', 'branch', 'sha', 'date', 'ledger', 'checks',
    'live', 'review', 'gaps', 'status']) {
    const r = good(); delete r[f];
    assert.ok(has(recordProblems(r, mem()), new RegExp(f)), f);
  }
});

test('a referenced file that does not exist is a problem', () => {
  const r = good(); r.live = 'nope.txt';
  assert.ok(has(recordProblems(r, mem()), /live file missing/));
  const c = good(); c.checks[0].output = 'nope.txt';
  assert.ok(has(recordProblems(c, mem()), /output file missing/));
});

test('check output from another day is a problem', () => {
  const f = { ...FILES, 'c.txt': 'filed: 2026-12-19\n# fail 0\n' };
  assert.ok(has(recordProblems(good(), mem(f)), /2026-12-19/));
  const g = { ...FILES, 'c.txt': '# fail 0\n' };
  assert.ok(has(recordProblems(good(), mem(g)), /no "filed:/));
});

test('done with open gaps is a problem; not done may have gaps', () => {
  const r = good(); r.gaps = ['live run missing'];
  assert.ok(has(recordProblems(r, mem()), /gap/));
  r.status = 'not done';
  assert.deepEqual(recordProblems(r, mem()), []);
});

test('a failing count in a done record is a problem', () => {
  for (const bad of ['# fail 2', 'step failed', 'error TS2322']) {
    const f = { ...FILES, 'c.txt': `filed: 2026-12-20\n${bad}\n` };
    assert.ok(has(recordProblems(good(), mem(f)), /failure/), bad);
    const r = { ...good(), status: 'not done', gaps: ['x'] };
    assert.deepEqual(recordProblems(r, mem(f)), [], bad);
  }
});

test('visual needs uiBans and doorTrace with a rules version', () => {
  const r = withVisual(); delete r.uiBans; delete r.doorTrace;
  const ps = recordProblems(r, mem());
  assert.ok(has(ps, /no uiBans/) && has(ps, /no doorTrace/));
  const f = { ...FILES, 'door.txt': 'filed: 2026-12-20\nno bound\n' };
  assert.ok(has(recordProblems(withVisual(), mem(f)), /rules version/));
});

test('4yt: nothing a record says stands in for the trace', () => {
  for (const said of [{ noModelCall: true }, { noModelCall: 'code only' },
    { doorTrace: 'none: no model call' }, { doorTrace: null }]) {
    const r = withVisual(); delete r.doorTrace;
    assert.ok(has(recordProblems({ ...r, ...said }, mem()), /doorTrace/),
      JSON.stringify(said));
  }
});

test('a not-done visual record may lack the evidence', () => {
  const r = { ...withVisual(), status: 'not done', gaps: ['no uiBans'] };
  delete r.uiBans; delete r.doorTrace;
  assert.deepEqual(recordProblems(r, mem()), []);
});

test('a JSON door trace with a rules version is accepted', () => {
  const j = '{"rules":{"version":"7efc047dd073"}}';
  const f = { ...FILES, 'door.txt': `filed: 2026-12-20\n${j}\n` };
  assert.deepEqual(recordProblems(withVisual(), mem(f)), []);
});

test('visual cannot be done while the ui-bans tool is absent', () => {
  const f = { ...FILES }; delete f['tools/check-ui-bans.mjs'];
  assert.ok(has(recordProblems(withVisual(), mem(f)), /not on this/));
});

function tmpDir(rec) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-'));
  fs.writeFileSync(path.join(d, 'x.json'), JSON.stringify(rec));
  return d;
}

test('gateProblems and the CLI exit 1 on a bad record', () => {
  const d = tmpDir({ unit: 'W-X' });
  assert.ok(gateProblems(d, realFs(d)).length > 0);
  const r = spawnSync('node', ['tools/done-gate.mjs', d],
    { encoding: 'utf8' });
  assert.equal(r.status, 1);
  assert.match(r.stdout, /FAIL x\.json/);
});

test('the CLI exits 0 on an empty register', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-'));
  const r = spawnSync('node', ['tools/done-gate.mjs', d],
    { encoding: 'utf8' });
  assert.equal(r.status, 0);
});

test('HANDOVER guard: planted claim without a record fails', () => {
  const d = tmpDir({ unit: 'W-X', status: 'done' });
  const lines = ['W-X merged', '- not done: W-Q merged', 'W-Q is done',
    'plain text with no unit is done'].join('\n');
  const ps = handoverProblems(lines, d);
  assert.equal(ps.length, 1);
  assert.match(ps[0], /W-Q/);
});

test('HANDOVER guard reads unit ids in any case', () => {
  const d = tmpDir({ unit: 'w-j-readback', status: 'done' });
  assert.deepEqual(handoverProblems('W-J-READBACK merged', d), []);
  const ps = handoverProblems('w-q3 accepted\nw-j-readback merged', d);
  assert.equal(ps.length, 1);
  assert.match(ps[0], /w-q3/);
});

test('HANDOVER.md names no unit as done without a record', () => {
  const text = fs.readFileSync('HANDOVER.md', 'utf8');
  const ps = handoverProblems(text, 'org/acceptance');
  assert.deepEqual(ps, [], ps.join('\n'));
});

test('a reopened record needs a reason, not the missing files', () => {
  const rec = { ...good(), status: 'reopened', live: 'gone.txt',
    checks: [{ cmd: 'x', output: 'gone-too.txt' }], gaps: ['open'] };
  assert.ok(has(recordProblems(rec, mem()), /no reason/));
  const why = { ...rec, reason: 'live proof cannot be found in history' };
  assert.deepEqual(recordProblems(why, mem()), []);
  assert.ok(!has(recordProblems({ ...why, status: 'done' }, mem()),
    /no reason/), 'only a reopened record is excused');
  assert.ok(has(recordProblems({ ...why, status: 'done' }, mem()),
    /file missing/));
});
