// Proofs of the flow gates (LEDGER 4kh, 4jz, 4kc, 4ka, 4it, 4ik). Code
// holds gates only, never what an agent writes (4le).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  orderFileProblems, recommendProblems, patchProblems, gateProblems,
} from './lib/step-gates.mjs';
import {
  businessReadProblems, ownerQuestionProblems,
} from './lib/business-read.mjs';
import { refusals } from './visual-flow.mjs';
import { judgementProblems, reviewFile } from './media-review.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const org = JSON.parse(fs.readFileSync(path.join(root, 'org/org.json')));
const agents = org.agents.map((a) => a.id);
const read = { file: 'business-read.md', version: 2,
  writtenBy: 'strategist', signedBy: 'creative-director' };
const rec = (o = {}) => ({ artifact: 'website-copy', role: 'copywriter',
  kind: 'make', orderFileVersion: 3, ...o });
const ctx = { orderVersion: 3, businessRead: read, businessVersion: 2,
  agents };

test('4kh: a step starts only with an order file version', () => {
  assert.deepEqual(orderFileProblems('s', rec(), 3), []);
  assert.equal(orderFileProblems('s', rec({ orderFileVersion: undefined }),
    3).length, 1);
  assert.equal(orderFileProblems('s', rec({ orderFileVersion: 0 }), 3)
    .length, 1);
  assert.match(orderFileProblems('s', rec({ orderFileVersion: 2 }), 3)[0],
    /order is at v3/);
});

test('4jz: no production artifact without a signed current read', () => {
  assert.deepEqual(businessReadProblems('s', read, 2), []);
  assert.match(businessReadProblems('s', null, 2)[0], /no business read/);
  assert.match(businessReadProblems('s', { ...read, signedBy: undefined },
    2)[0], /not signed/);
  assert.match(businessReadProblems('s', { ...read, signedBy: 'strategist' },
    2)[0], /not signed/);
  assert.match(businessReadProblems('s', { ...read, version: 1 }, 2)[0],
    /stale/);
});

test('4kc: a creative judgement needs a media-review file', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-'));
  const good = path.join(dir, 'ok.md');
  fs.writeFileSync(good, reviewFile({ text: 'Fine.', inputTokens: 1,
    outputTokens: 1, thoughtTokens: 0 }, 'claude-opus-5-6', '0.0100')
    + 'Talk: none nothing-refused\n');
  const wrong = path.join(dir, 'wrong.md');
  fs.writeFileSync(wrong, 'Fine.\nModel: other\n');
  const r = (o) => rec({ role: 'creative-director', kind: 'review',
    ...o });
  const rd = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null);
  assert.deepEqual(judgementProblems(r({ reviewFile: good }), rd), []);
  assert.match(judgementProblems(r(), rd)[0], /no media-review file/);
  assert.match(judgementProblems(r({ reviewFile: path.join(dir, 'no.md') }),
    rd)[0], /does not exist/);
  assert.match(judgementProblems(r({ reviewFile: wrong }), rd)[0],
    /not a claude-opus-5-6/);
  assert.match(judgementProblems(rec({ judgement: 'picture' }), rd)[0],
    /no media-review file/);
  assert.deepEqual(judgementProblems(rec(), rd), []);
});

test('a review file without a Talk: line is refused', () => {
  const of = (tail) => judgementProblems(rec({ judgement: 'picture',
    reviewFile: 'r.md' }),
  () => `Fine.\nModel: claude-opus-5-6\nCost: USD 0.1\n${tail}`);
  assert.match(of('')[0], /no Talk: line/);
  // only the file's last line counts, not one quoted in the answer
  assert.match(of('Talk: x confirmed\nmore text\n')[0], /no Talk: line/);
  assert.match(of('Talk: none\n')[0], /no Talk: line/);
  assert.match(of('Talk: j/a open\n')[0], /is open, not confirmed/);
  assert.match(of('Talk: j/a stopped\n')[0], /stops the work/);
  assert.deepEqual(of('Talk: j/a confirmed\n'), []);
  assert.deepEqual(of('Talk: none nothing-refused\n'), []);
});

test('4ka: a recommendation names the agent, never the lead', () => {
  const r = (by) => rec({ recommendation: 'Route 2', recommendedBy: by });
  assert.deepEqual(recommendProblems(r('creative-director'), agents), []);
  assert.match(recommendProblems(r('lead'), agents)[0], /not an agent/);
  assert.match(recommendProblems(r('lead'), [...agents, 'lead'])[0],
    /not an agent/);
  assert.match(recommendProblems(r(undefined), agents)[0], /names no agent/);
  assert.match(recommendProblems(r('nobody'), agents)[0], /not an agent/);
  assert.deepEqual(recommendProblems(rec(), agents), []);
});

test('4it: patch rounds are logged; a third is flagged', () => {
  const p = (n) => Array.from({ length: n }, (_, i) => ({ round: i + 1,
    what: 'spacing' }));
  assert.deepEqual(patchProblems(rec({ patches: p(2) })), []);
  assert.match(patchProblems(rec({ patches: p(3) }))[0], /not flagged/);
  assert.deepEqual(patchProblems(rec({ patches: p(3),
    patchFlagged: true })), []);
  assert.match(patchProblems(rec({ patches: [{ round: 1 }] }))[0],
    /not logged/);
});

test('4ik: a copy or design choice is not put to the owner', () => {
  const q = (o) => ({ to: 'owner', kind: 'other', text: 'x', ...o });
  assert.equal(ownerQuestionProblems(q({ kind: 'copy' })).length, 1);
  assert.equal(ownerQuestionProblems(q({
    text: 'Which tagline do you prefer?' })).length, 1);
  assert.equal(ownerQuestionProblems(q({
    text: 'Which colour palette?' })).length, 1);
  assert.deepEqual(ownerQuestionProblems(q({ kind: 'money',
    text: 'Approve the picture spend of USD 0.22?' })), []);
  // What agents ask clients is never restricted.
  assert.deepEqual(ownerQuestionProblems(q({ to: 'client',
    text: 'Which tagline do you prefer?' })), []);
});

test('the gates together hold a good record and refuse a bad one', () => {
  assert.deepEqual(gateProblems(rec(), ctx), []);
  const bad = rec({ orderFileVersion: undefined, recommendation: 'A',
    recommendedBy: 'lead', ownerQuestions: [{ kind: 'design',
      text: 'Pick a layout' }] });
  assert.equal(gateProblems(bad, { ...ctx, businessRead: null }).length, 4);
});

test('the record fields are listed for every gate', () => {
  const f = JSON.parse(fs.readFileSync(path.join(root,
    'org/step-record.json'))).fields;
  for (const k of ['businessRead', 'recommendedBy', 'reviewFile',
    'patches', 'patchFlagged', 'ownerQuestions', 'flaggedQuestions']) {
    assert.ok(f[k], k);
  }
});

test('the flow tool refuses a step with no gate context (wired)', () => {
  const sign = { artifact: 'website-concept', role: 'creative-director',
    kind: 'make', points: [] };
  const has = (order, r, re) => refusals(order, r, undefined, [], 'x')
    .some((m) => re.test(m));
  const order = { signed: [], orderVersion: 1, businessRead: read };
  assert.ok(has(order, sign, /no order file version/));
  assert.ok(has({ ...order, orderVersion: 3 }, { ...sign,
    orderFileVersion: 2 }, /order is at v3/));
  assert.ok(has({ signed: [] }, { ...sign, orderFileVersion: 1 },
    /no business read/));
  assert.ok(!has(order, { ...sign, orderFileVersion: 1 },
    /order file|business read/));
});
