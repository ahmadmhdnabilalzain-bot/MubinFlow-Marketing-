import os from 'node:os';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { loadApprovals, seatFor } from './lib/approvals.mjs';
import { approveCommand } from './lib/approve-command.mjs';
import { trailProblems } from './lib/approval-gate.mjs';

const root = new URL('..', import.meta.url).pathname;
const matrix = loadApprovals(root);

function quiet(fn) {
  const out = [];
  const log = console.log;
  console.log = (...a) => out.push(a.join(' '));
  process.exitCode = 0;
  return fn().then(() => {
    console.log = log;
    const code = process.exitCode;
    process.exitCode = 0;
    return { out: out.join('\n'), code };
  }, (e) => { console.log = log; throw e; });
}

const mem = (order) => ({ read: () => structuredClone(order),
  write: (_f, o) => { order = o; }, needsOf: () => ({ needs: [] }),
  get order() { return order; } });

const say = (...v) => async () => v.shift();

test('4rd: the senior queue seat is the seat the matrix names', () => {
  const src = fs.readFileSync(path.join(root,
    'packages/site-deploy/src/scheduler-orders.ts'), 'utf8');
  assert.match(src, new RegExp(`SENIOR_SEAT = "${
    seatFor(matrix, 'issue-reply')}"`));
  assert.equal(seatFor(matrix, 'support-entry'),
    seatFor(matrix, 'issue-reply'));
});

test('4rd: approve files the seat\'s decision on the order', async () => {
  const d = mem({ signed: [], records: [] });
  const ask = say({ verdict: 'approve', reasons: ['clear'] });
  const r = await quiet(() => approveCommand('o.json', 'issue-reply',
    { about: 'The client says the logo is off.' }, { ...d, ask }));
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /SIGNED-OFF issue-reply by account-manager/);
  assert.equal(d.order.decisions[0].by, 'account-manager');
  assert.equal(d.order.approvals.at(-1).decidedBy, 'account-manager');
});

test('a decision signed off on the same words is not asked again',
  async () => {
  const d = mem({ signed: [], records: [] });
  let asked = 0;
  const ask = async () => {
    asked += 1;
    return { verdict: 'approve', reasons: ['clear'] };
  };
  const run = (about) => quiet(() => approveCommand('o.json',
    'issue-reply', { about }, { ...d, ask }));
  await run('The logo is off.');
  const again = await run('The logo is off.');
  assert.match(again.out, /SIGNED-OFF issue-reply by account-manager \(on/);
  assert.equal(asked, 1);
  await run('The logo is still off.');
  assert.equal(asked, 2, 'other words are another matter');
  d.order.amendments = [{ date: '2026-12-26', by: 'Owner',
    said: 'Softer colours.', changes: [] }];
  await run('The logo is still off.');
  assert.equal(asked, 3, 'a new round is read again');
});

test('a decision is asked again when what the seat is told changes',
  async () => {
  const read = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'read-')),
    'business-read.md');
  fs.writeFileSync(read, 'They sell bread.');
  const d = mem({ signed: [], records: [], businessRead: { file: read } });
  let asked = 0;
  const ask = async () => {
    asked += 1;
    return { verdict: 'approve', reasons: ['clear'] };
  };
  const run = () => quiet(() => approveCommand('o.json', 'refund-request',
    { about: 'Refund it.' }, { ...d, ask }));
  await run();
  await run();
  assert.equal(asked, 1);
  fs.writeFileSync(read, 'They sell cars.');
  await run();
  assert.equal(asked, 2, 'the changed business read was never seen');
});

test('4rd: a send-back stops the run; three returns send it up', async () => {
  const d = mem({ signed: [], records: [], approvals: [] });
  const back = async () => ({ verdict: 'return', reasons: ['too long'] });
  for (let i = 0; i < 3; i++) {
    const r = await quiet(() => approveCommand('o.json', 'support-entry',
      { about: 'Entry 7.' }, { ...d, ask: back }));
    assert.match(r.out, /RETURNED support-entry by account-manager/);
    assert.equal(r.code, 1);
  }
  const seen = [];
  const ask = async (i) => { seen.push(i.seat);
    return { verdict: 'approve', reasons: ['ok'] }; };
  const up = await quiet(() => approveCommand('o.json', 'support-entry',
    { about: 'Entry 7.' }, { ...d, ask }));
  assert.match(up.out, /SIGNED-OFF support-entry by managing-director/);
  assert.deepEqual(seen, ['managing-director']);
});

test('4rd: approve refuses a person, an unknown subject, no words',
  async () => {
  const d = mem({ signed: [], records: [] });
  const ask = say();
  for (const [subject, opts, re] of [
    ['issue-reply', { about: 'x', by: 'Ahmad' }, /no --by/],
    ['issue-reply', { about: 'x', owner: 'me' }, /no --owner/],
    ['nonsense', { about: 'x' }, /neither a matrix artefact/],
    ['issue-reply', {}, /needs --about/]]) {
    const r = await quiet(() => approveCommand('o.json', subject, opts,
      { ...d, ask }));
    assert.equal(r.code, 1);
    assert.match(r.out, re);
  }
});

test('4rd: a hand-written sign-off with no approval filed is refused', () => {
  const rec = { artifact: 'website-copy', role: 'creative-director',
    kind: 'sign-off' };
  assert.equal(trailProblems({ approvals: [] }, rec).length, 1);
  assert.deepEqual(trailProblems({ approvals: [{ kind: 'approval',
    artifact: 'website-copy', seat: 'creative-director' }] }, rec), []);
  assert.deepEqual(trailProblems({}, { ...rec, role: 'client',
    typed: 'yes' }), []);
});

test('4rd: no flow file writes a sign-off record or a person seat', () => {
  const files = [...fs.readdirSync(path.join(root, 'tools/lib'))
    .map((f) => `tools/lib/${f}`)]
    .filter((f) => f.endsWith('.mjs'));
  const hits = files.filter((f) => /kind: 'sign-off'/.test(
    fs.readFileSync(path.join(root, f), 'utf8')));
  // the client's typed word, the make loop and a test kit: nowhere else;
  // expand-hold and site-doc-file name the step a lift is read for and
  // record no sign-off
  assert.deepEqual(hits.sort(), ['tools/lib/expand-hold.mjs',
    'tools/lib/make-signoff.mjs',
    'tools/lib/make-testkit.mjs',
    // the owner's typed approval of the finished site (4yx)
    'tools/lib/site-approval.mjs',
    'tools/lib/site-doc-file.mjs',
    'tools/lib/visual-flow-make.mjs',
    'tools/lib/visual-flow-records.mjs']);
  for (const f of ['tools/lib/step-loop.mjs', 'tools/lib/make-util.mjs',
    'tools/lib/visual-flow-make.mjs', 'tools/lib/visual-flow-records.mjs',
    'tools/lib/visual-flow-filing.mjs']) {
    const t = fs.readFileSync(path.join(root, f), 'utf8');
    assert.doesNotMatch(t, /a person decides|signer-lead|'owner'\]\[/, f);
  }
});

test('4rd: the live run files every matter, a send-back, an escalation',
  async () => {
    const { execFileSync } = await import('node:child_process');
    const out = execFileSync(process.execPath, [path.join(root,
      'tools/approvals-live.mjs')], { encoding: 'utf8' });
    for (const m of Object.keys(matrix.matters)) {
      assert.match(out, new RegExp(`== ${m}: `), m);
    }
    assert.match(out, /FILED return website-copy/);
    assert.match(out, /FILED escalation website-design by creative-director/);
    assert.match(out, /SIGNED-OFF website-design by managing-director/);
    assert.match(out, /decided by a person: 0/);
  });
