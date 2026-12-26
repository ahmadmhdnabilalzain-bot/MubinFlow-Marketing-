// A bare row releases no piece's talk of the same id: a piece's rows are
// `piece/talk`, released by the piece's own road (LEDGER 5ef).
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { releaseHeld } from './lib/talk-release.mjs';

const held = () => [{ id: 'copy', asker: 'creative-director',
  to: 'copywriter', state: 'answered', turns: [{ by: 'copywriter',
    kind: 'event', text: 'gave no confirmation.', refusal: true,
    silent: true, at: '2026-12-26T00:00:00.000Z' }] }];

test('a bare row reopens its own talk, never a piece\'s', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'own-file-'));
  for (const f of ['talks.json', 'talks-p1.json']) {
    fs.writeFileSync(path.join(dir, f), JSON.stringify(held()));
  }
  fs.writeFileSync(path.join(dir, 'held.json'), JSON.stringify([{
    kind: 'held', order: 'J-1', matter: 'p1/copy', seat: 'copywriter',
    to: 'account-manager', why: 'Held.', at: '2026-12-26T00:00:00.000Z' }]));
  const piece = fs.readFileSync(path.join(dir, 'talks-p1.json'), 'utf8');
  assert.deepEqual(releaseHeld(dir, 'Look again.', 'account-manager',
    'copy'), ['copy']);
  assert.equal(fs.readFileSync(path.join(dir, 'talks-p1.json'), 'utf8'),
    piece);
});

test('a talk file of one card, with no piece row, is released', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'own-file-'));
  fs.writeFileSync(path.join(dir, 'talks-card-1.json'),
    JSON.stringify(held()));
  assert.deepEqual(releaseHeld(dir, 'Look again.', 'account-manager',
    'copy'), ['copy']);
});
