// A social change held on a paid file that is gone: releasing its row lets
// it be bought once, and a second release buys nothing more.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { heldKeptFilm } from './lib/social-film-kept.mjs';
import { releasePiece } from './lib/social-held.mjs';

test('the release of a gone paid file frees exactly that buy', async () => {
  const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'sr-')),
    'a set  of pieces');
  const paid = path.join(dir, 'paid');
  fs.mkdirSync(paid, { recursive: true });
  fs.writeFileSync(path.join(paid, 'bought-p1.json'),
    '{"s1":{"keys":["k1"]}}');
  const record = path.join(paid, 'k1.json');
  fs.writeFileSync(record, '{"bytes":true,"sha":"x"}');
  const lost = heldKeptFilm(dir, 'J-1', 'p1');
  assert.match(lost.error, /releasing this row buys it once more/);
  const said = { matter: 'social-kept:p1', words: 'Buy it again.',
    by: 'account-manager' };
  await releasePiece(dir, 'J-1', said);
  assert.ok(!fs.existsSync(record), 'the record is set aside');
  assert.equal(heldKeptFilm(dir, 'J-1', 'p1'), null);
  fs.writeFileSync(record, '{"bytes":true,"sha":"x"}');
  await releasePiece(dir, 'J-1', said);
  assert.ok(fs.existsSync(record), 'a second release frees nothing');
});
