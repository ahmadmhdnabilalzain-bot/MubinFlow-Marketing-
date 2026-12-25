// Every road where the Arabic gate changes or refuses words another
// wrote: with the writer's confirmation withheld, the work stops.
import { keeping } from './lib/arabic-full-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileWording } from './client-wording.mjs';
import { approveHeadlines } from './lib/arabic-headlines.mjs';
import { AR, FACTS, ORDER, ctxOf } from './lib/site-testkit.mjs';
import { arabicSheet } from './lib/site-sheet-doc.mjs';
import { keepingDoors } from './lib/social-order-keep.mjs';
import { scriptPiece } from './lib/social-order-script.mjs';
import { repairField } from './site-field-repair.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'gate-talk-'));
const changes = (l) => ({ ...l, ar: `${l.ar} ${AR}` });
const withheld = async () => {
  throw new Error('the writer did not answer');
};
/** A gate that changes what it is sent, its writer silent. */
const gateOf = (say = withheld) => {
  const gate = async (lines) => ({ approved: true, models: ['claude-x'],
    lines: lines.map(changes) });
  gate.say = () => say;
  return gate;
};
const STOPPED = /writer did not answer; talk arabic-pass:.*not confirmed/;

function social(gate, dir = tmp()) {
  const k = { jobsRoot: dir, arabicGate: gate, sorter: null,
    jobOf: () => 'INT-x', dir: () => dir, filed: () => {},
    sidecar: (_c, _o, id) => path.join(dir, `${id}.json`),
    briefOf: async () => ({}), langsOf: async () => ['en', 'ar'],
    gated: async (_c, _o, w) => w };
  const doors = keepingDoors(k);
  return { keep: doors.keep, filed: () => fs.existsSync(k.sidecar(0, 0,
    'p1')) };
}
const post = (kind) => ({ kind, platform: 'instagram', day: '2026-12-26',
  caption: { en: 'Ask us.', ar: AR } });

test('social: a post is not kept', async () => {
  const s = social(gateOf());
  await assert.rejects(s.keep('c', 'o', 'p1', post('post')), STOPPED);
  assert.equal(s.filed(), false);
});

test('film script: the plan is not made', async () => {
  const s = social(gateOf());
  const w = { ...post('video'), script: { voice: [], shots: [] } };
  await assert.rejects(scriptPiece('c', 'o', 'p1', w, s.keep), STOPPED);
  assert.equal(s.filed(), false);
});

test('social: a refused caption is answered before it is held',
  async () => {
    const asked = [];
    const gate = async (lines) => ({ approved: false, lines,
      heldBecause: 'it reads as translated' });
    gate.say = () => async (role, move, task) => {
      asked.push([role, move, task]);
      return keeping(task, JSON.stringify({ settled: true,
        words: 'I accept it.', open: [] }));
    };
    const s = social(gate);
    await assert.rejects(s.keep('c', 'o', 'p1', post('post')),
      /Arabic is held: it reads as translated/);
    assert.deepEqual(asked.map((a) => a.slice(0, 2)),
      [['copywriter', 'read']]);
    assert.match(asked[0][2], /translated/);
    assert.equal(s.filed(), false);
  });

test('social: the writer is answered until the line stands', async () => {
  const roles = [];
  let gates = 0;
  const gate = async (lines) => ({ approved: true,
    lines: (gates += 1) === 1 ? lines.map(changes) : lines });
  const answer = async (role, move) => {
    roles.push(`${role}:${move}`);
    if (move === 'mend') {
      return JSON.stringify({ lines: [{ id: 'caption.ar', ar: AR }] });
    }
    return JSON.stringify(roles.length === 1 ? { settled: false,
      words: 'Keep my line.', open: [{ id: 'caption.ar', why: 'mine' }] }
      : { settled: true, words: 'It stands.', open: [] });
  };
  gate.say = () => async (role, move, task) => keeping(task,
    await answer(role, move));
  const s = social(gate);
  await s.keep('c', 'o', 'p1', post('post'));
  assert.deepEqual(roles, ['copywriter:read', 'arabic-editor:mend',
    'copywriter:read']);
});

test('brand sheet: no sheet is made', async () => {
  const ctx = ctxOf(tmp());
  const plain = ctx.seat;
  ctx.seat = async (spec) => (spec.step.startsWith('arabic-talk-wrote')
    ? withheld() : plain(spec));
  ctx.pageGate = async (lines) => ({ approved: true, lines: lines
    .map((l) => (l.id === 'sample' ? changes(l) : l)) });
  await assert.rejects(arabicSheet(ORDER, FACTS, ctx), STOPPED);
});

const fileOf = (dir, value) => {
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify(value));
  return file;
};

test('concept headline: it is not approved', async () => {
  const file = fileOf(tmp(), {});
  await assert.rejects(approveHeadlines(file, { id: 'card-1',
    headline: `Ask us / ${AR}` }, gateOf()), STOPPED);
  assert.equal(JSON.parse(fs.readFileSync(file)).arabicHeadlines, undefined);
});

const from = { en: '## Old\n\nWe plan.', ar: `## ${AR}\n\n${AR} قديم.` };
const to = { en: '## New\n\nWe plan.', ar: `## ${AR}\n\n${AR} جديد.` };

function wordingOrder() {
  const dir = tmp();
  const doc = path.join(dir, 'website-copy.json');
  fs.writeFileSync(doc, JSON.stringify({ envelope: {}, body: { pages: [
    { english: from.en, arabic: from.ar }] } }));
  return fileOf(dir, { records: [{ artifact: 'website-copy',
    files: [doc] }] });
}
const notFiled = (file) => assert.equal(JSON.parse(fs.readFileSync(file))
  .wording, undefined);

test('client wording: nothing is filed', async () => {
  const file = wordingOrder();
  await assert.rejects(fileWording(file, { from, to, by: 'client',
    said: 'new' }, gateOf()), STOPPED);
  notFiled(file);
});

test('field repair asked by the writer: nothing is filed', async () => {
  const file = wordingOrder();
  const passage = { en: `## A\n\n${'word '.repeat(25).trim()}`,
    ar: `## ${AR}\n\n${AR} ${AR}.` };
  const ctx = { cacheDir: tmp(), seat: async () => JSON.stringify(passage) };
  await assert.rejects(repairField(file, { name: 'x', why: 'say it', from,
    by: 'copywriter', said: 'mend' }, { ctx, gate: gateOf() }), STOPPED);
  notFiled(file);
});

test('a refusal the writer accepted is not replayed to a later run',
  async () => {
    let asked = 0;
    const gate = async (lines) => ({ lines,
      approved: (asked += 1) > 1, heldBecause: 'not yet' });
    gate.say = () => async (_r, _m, task) => keeping(task, JSON.stringify({
      settled: true, words: 'I accept it.', open: [] }));
    const s = social(gate);
    await assert.rejects(s.keep('c', 'o', 'p1', post('post')), /is held/);
    await s.keep('c', 'o', 'p1', post('post'));
    assert.equal(asked, 2);
  });

const heldOf = (rows) => rows.filter((r) => r.kind === 'held');
const rowSays = (rows) => {
  assert.equal(rows.length, 1);
  assert.equal(rows[0].to, 'account-manager');
  assert.match(rows[0].matter, /^arabic-pass:gate:/);
  assert.match(rows[0].why, /not confirmed/);
};

test('a gate talk that stops tells the account manager, once', async () => {
  const dir = tmp();
  const { keep } = social(gateOf(), dir);
  const post1 = () => keep('c', 'o', 'p1', post('post'));
  await assert.rejects(post1(), STOPPED);
  await assert.rejects(post1(), STOPPED);
  rowSays(JSON.parse(fs.readFileSync(path.join(dir, 'held.json'))));
});

test('a writer who does not agree tells the account manager, on the order',
  async () => {
    const file = fileOf(tmp(), {});
    const say = async (role, move, task) => (move === 'read'
      ? keeping(task, JSON.stringify({ settled: false, words: 'No.',
        open: [{ id: 'ar', why: 'no' }] })) : 'nothing readable');
    await assert.rejects(approveHeadlines(file, { id: 'card-1',
      headline: `Ask us / ${AR}` }, gateOf(say)), /arabic-pass/);
    rowSays(heldOf(JSON.parse(fs.readFileSync(file)).approvals ?? []));
  });
