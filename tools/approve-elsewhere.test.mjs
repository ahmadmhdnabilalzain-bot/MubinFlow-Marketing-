// The posts and the logo kit are decided in their own orders: the website
// command refuses them at the start, and the social order still approves
// its own (the logo order's road is in talk-ruled-makers.test.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/ts-load.mjs';
const { main } = await import('./visual-flow.mjs');
const { approveCommand } = await import('./lib/approve-command.mjs');
const { seniorSeam } = await import('./lib/social-order-senior.mjs');
const { standInTalk } = await import('./lib/social-talk-standin.mjs');
const { loadApprovals } = await import('./lib/approvals.mjs');
const { SEAT_YES } = await import('./lib/seat-yes.mjs');

const root = path.resolve(import.meta.dirname, '..');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'elsewhere-'));
const PIECES = [['copy-deliverable', /the social order/],
  ['business-kit', /the logo order/]];

async function said(run) {
  const lines = [];
  const { log } = console;
  console.log = (x) => lines.push(String(x));
  try { await run(); } finally { console.log = log; }
  const code = process.exitCode;
  process.exitCode = 0;
  return { text: lines.join('\n'), code };
}

test('make, signoff and approve refuse the two at the start', async () => {
  const file = path.join(tmp(), 'order.json');
  fs.writeFileSync(file, JSON.stringify({ signed: [], records: [] }));
  for (const [piece, where] of PIECES) {
    for (const cmd of ['make', 'signoff']) {
      const r = await said(() => main([cmd, file, piece]));
      assert.match(r.text, where, `${cmd} ${piece}`);
      assert.equal(r.code, 1);
    }
    const asked = [];
    const r = await said(() => approveCommand(file, piece, {}, {
      read: () => ({ signed: [], records: [] }), write: () => {},
      needsOf: () => ({ needs: [] }), ask: async (i) => asked.push(i) }));
    assert.match(r.text, where);
    assert.equal(asked.length, 0);
  }
});

test('the social order still approves its post on its own road',
  async () => {
    const org = JSON.parse(fs.readFileSync(`${root}/org/org.json`, 'utf8'));
    const jobs = tmp();
    const seats = [];
    const w = { kind: 'post', day: '2027-01-04', platform: 'instagram',
      caption: { en: 'One.' }, seat: 'copywriter' };
    const { senior } = seniorSeam({ jobsRoot: jobs, jobOf: () => 'INT-x',
      agents: { seat: async (_b, _w, who) => { seats.push(who);
        return SEAT_YES; } },
      names: org.agents.map((a) => a.id), matrix: loadApprovals(`${root}/`),
      door: (_s, _r, _c, _o, fn) => fn(), dir: () => jobs,
      talkAsk: standInTalk, written: () => w, clientFiles: async () => [],
      briefOf: async () => ({ languages: ['en'] }), langsOf: async () => ['en'],
      asWritten: async (_c, _o, _w, p) => p, seenBy: async (_c, _o, x) => x });
    const got = await senior('c', 'o', { id: 'p1', caption: w.caption,
      files: [] });
    assert.equal(got.ok, true, JSON.stringify(got));
    assert.deepEqual(seats, ['creative-director']);
    const talks = path.join(jobs, 'talks-p1.json');
    // a yes at once leaves nothing to talk about
    assert.equal(fs.existsSync(talks), false);
  });

test('what takes the posts is refused naming them and their step',
  async () => {
    const { needsOf } = await import('./visual-flow.mjs');
    // publishing-log has no seat in the matrix: it is never taken at all
    for (const piece of ['campaign-build', 'video-brief']) {
      const asked = [];
      const r = await said(() => approveCommand('f', piece, {}, {
        read: () => ({ signed: [], records: [] }), write: () => {},
        needsOf, ask: async (i) => asked.push(i) }));
      assert.match(r.text, /copy-deliverable is not signed off: the social/,
        piece);
      assert.equal(asked.length, 0);
    }
  });
