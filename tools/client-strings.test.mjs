// What reaches a client carries no ledger id, role id or process talk:
// every table and builder that is client-bound is walked here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { clientWordProblems, roleIds } from './lib/client-words.mjs';
import { clientTable } from './lib/client-lines.mjs';
import { sendProblemLines } from './lib/step-loop.mjs';
import { signoffProblemLines } from './lib/make-rules.mjs';

const json = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url),
  'utf8'));
const MSG = '../apps/web/src/messages/';
const LINES = json('../org/client-lines.json');

function walk(o, path = '') {
  if (typeof o === 'string') return [[path, o]];
  return Object.entries(o ?? {}).flatMap(([k, v]) =>
    walk(v, path ? `${path}.${k}` : k));
}
const bad = (rows, opts) => rows.flatMap(([p, t]) =>
  clientWordProblems(t, opts).map((w) => `${p}: ${w}: ${t}`));

test('the checker catches each kind of leak', () => {
  for (const t of ['a client job takes no cheap seat (LEDGER 4db)',
    'see (4db)', 'ask the account-manager', 'the operator holds it',
    'the gate is shut', 'an artefact', 'an artifact', 'the AI wrote it',
    'a step was missed'].map((x) => x)) {
    assert.ok(clientWordProblems(t, { strict: true }).length > 0, t);
  }
  assert.ok(roleIds().includes('account-manager'));
  assert.deepEqual(clientWordProblems('Your order is paid.'), []);
});

test('every client line is in both languages, short and clean', () => {
  const rows = walk(Object.fromEntries(Object.entries(LINES)
    .filter(([k]) => k !== 'note')));
  assert.ok(rows.length >= 30);
  assert.deepEqual(bad(rows, { strict: true }), []);
  for (const t of ['council', 'send', 'signoff']) {
    for (const [id, l] of Object.entries(LINES[t])) {
      assert.ok(l.en && l.ar, `${t}.${id} lacks a language`);
      assert.ok(l.en.length <= 110 && l.ar.length <= 110, `${t}.${id}`);
      assert.match(l.ar, /[\u0600-\u06ff]/, `${t}.${id} is not Arabic`);
    }
  }
});

test('the refusal lines of the web are clean in both languages', () => {
  for (const f of ['en', 'ar']) {
    const rows = walk(json(`${MSG}${f}.json`).refusal);
    assert.ok(rows.length >= 30);
    assert.deepEqual(bad(rows, { strict: true }), [], f);
  }
});

test('the client pages of the web are clean in both languages', () => {
  for (const f of ['en', 'ar']) {
    const m = json(`${MSG}${f}.json`);
    const { operator, ...rest } = m;
    const rows = walk(rest).filter(([p]) =>
      !/^(signup\.operator|me\.assisted\.askWords)/.test(p));
    assert.deepEqual(bad(rows), [], f);
  }
});

test('the send builder speaks to a client in plain lines only', () => {
  const cases = [{ paid: false, approved: false }, { paid: true,
    approved: false }, { paid: false, approved: true }];
  for (const c of cases) {
    const out = sendProblemLines({ to: 'client', marked: false,
      ownSite: false, ...c });
    assert.ok(out.length >= 2);
    for (const p of out) {
      assert.match(p.internal, /^send: /);
      assert.equal(p.client, clientTable('send')[p.id]);
      assert.deepEqual(bad(walk(p.client).map(([k, t]) => [k, t]),
        { strict: true }), []);
      assert.notEqual(p.client.en, p.internal);
    }
  }
});

test('the sign-off builder speaks to a client in plain lines only', () => {
  const ctx = { isWord: (w) => w === 'yes', agents: ['account-manager'],
    ownSite: false };
  const runs = [
    [{ awaiting: [], signed: ['a'] }, 'a', 'yes', 'client'],
    [{ awaiting: [], signed: [] }, 'a', '', 'client'],
    [{ awaiting: [{ artifact: 'a' }], signed: [] }, 'a', 'no', 'client'],
    [{ awaiting: [{ artifact: 'a' }], signed: [] }, 'a', 'yes', 'lead'],
  ];
  const ids = new Set();
  for (const [o, a, t, by] of runs) {
    for (const p of signoffProblemLines(o, a, t, by, ctx)) {
      ids.add(p.id);
      assert.match(p.internal, /^signoff-/);
      assert.deepEqual(bad(walk(p.client), { strict: true }), []);
    }
  }
  assert.deepEqual([...ids].sort(), Object.keys(LINES.signoff).sort());
});
