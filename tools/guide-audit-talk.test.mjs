// The guide audit's talk: a manager's ruling decides what the audit does.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { sourcesFor } from './lib/action-gaps.mjs';
import { actionMap, ROOT } from './lib/actions.mjs';
import { auditGaps } from './lib/guide-audit.mjs';

const ID = Object.keys(actionMap(ROOT).actions)[0];
const notes = (url) => ({ good: [1, 2, 3].map((n) => ({
  text: `Line ${n} stays short and clear`, source: url })) });

function world() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-'));
  const url = sourcesFor(ID)[0];
  const put = (file, text) => {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.writeFileSync(path.join(dir, file), text);
  };
  put('gaps.jsonl', `${JSON.stringify({ action: ID })}\n`);
  put(`provisional/${ID.split(':').at(-1)}.json`,
    JSON.stringify(notes('https://first.example/page')));
  return { dir, url };
}

/** The reviewer never agrees, so the manager rules `proceed`. */
const seats = (w, proceed) => async (q) => {
  if (q.task.includes('"proceed"')) {
    return JSON.stringify({ proceed, words: 'My ruling.' });
  }
  if (q.task.includes('"settled"')) {
    return '{"settled":false,"words":"Check line two again."}';
  }
  if (/CRAFT or REFUSE/.test(q.task)) return 'CRAFT';
  if (/this ruling/.test(q.task)) return 'I have it.';
  return JSON.stringify({ verdict: 'accept', why: 'matches',
    notes: notes(w.url) });
};

const audit = async (proceed) => {
  const w = world();
  const [got] = await auditGaps({ dir: w.dir, ask: seats(w, proceed),
    read: async () => 'a second page' });
  const accepted = fs.existsSync(path.join(w.dir, 'accepted'));
  return { got, accepted };
};

test('a ruling to go on lets the accepted notes through', async () => {
  const r = await audit(true);
  assert.equal(r.got.verdict, 'accept', r.got.verdict);
  assert.equal(r.accepted, true);
});

test('a ruling to stop keeps the guide provisional', async () => {
  const r = await audit(false);
  assert.equal(r.got.verdict, 'keep-provisional');
  assert.equal(r.accepted, false);
});
