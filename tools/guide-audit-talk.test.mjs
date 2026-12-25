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

/** The reviewer never agrees, so the manager rules; a research seat
 * given the ruling to act on keeps the guide provisional. */
const seats = (w, stands, confirmed = true) => async (q) => {
  if (q.task.includes('"stands"')) {
    return JSON.stringify({ stands, words: 'Recheck line two.' });
  }
  if (q.task.includes('"settled"')) {
    return '{"settled":false,"words":"Check line two again."}';
  }
  if (/CRAFT or REFUSE/.test(q.task)) return 'CRAFT';
  if (/this ruling/.test(q.task)) {
    return JSON.stringify({ confirmed, words: 'My line on it.' });
  }
  return JSON.stringify({ why: 'matches', notes: notes(w.url),
    verdict: q.task.includes('You are asked: Recheck line two.')
      ? 'keep-provisional' : 'accept' });
};

const audit = async (stands, confirmed) => {
  const w = world();
  const [got] = await auditGaps({ dir: w.dir,
    ask: seats(w, stands, confirmed), read: async () => 'a second page' });
  const accepted = fs.existsSync(path.join(w.dir, 'accepted'));
  return { got, accepted };
};

test('a verdict that stands is filed as it is', async () => {
  const r = await audit(true);
  assert.equal(r.got.verdict, 'accept', r.got.verdict);
  assert.equal(r.accepted, true);
});

test('a verdict that does not stand is audited again first', async () => {
  const r = await audit(false);
  assert.equal(r.got.verdict, 'keep-provisional', r.got.verdict);
  assert.equal(r.accepted, false);
});

test('an unconfirmed ruling accepts nothing', async () => {
  const r = await audit(true, false);
  assert.equal(r.got.verdict, 'keep-provisional', r.got.verdict);
  assert.equal(r.accepted, false);
});
