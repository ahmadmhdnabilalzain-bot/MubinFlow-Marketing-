// A "stands" one seat has not answered keeps its row through the clock's
// look, whatever shelf the talk is kept on.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { releaseRow } from './lib/talk-release.mjs';

const at = '2026-12-01T06:00:00.000Z';
const turn = (by, kind, text) => ({ by, kind, text, at });
const talk = { id: 'copy-review:1', client: 'c', channel: 'copy-review',
  asker: 'arabic-editor', to: 'copywriter', state: 'confirmed',
  ruler: 'creative-director', stands: true, lifted: false, liftWaits: true,
  question: 'It says less.', answer: 'Keep it.', turns: [
    turn('arabic-editor', 'question', 'It says less.'),
    turn('creative-director', 'ruling', 'Keep it.')] };
const row = { kind: 'held', matter: talk.id, talk: talk.id, at,
  seat: 'copywriter', order: 'J1', why: 'held', clock: true };

test('ten days of the clock leave the one row', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'silent-row-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ jobNumber: 'J1', talks: [talk],
    approvals: [row] }));
  for (let day = 1; day <= 10; day++) {
    await releaseRow(file, 'J1', { matter: talk.id, words: '', by: 'clock',
      clock: true });
  }
  const now = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.deepEqual(now.approvals.map((r) => r.matter), [talk.id]);
  assert.equal(now.talks[0].liftWaits, true);
});
