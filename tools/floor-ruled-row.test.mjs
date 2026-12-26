// A floor piece ruled against waits on a row that names its maker, the
// ruling and the command that hands the new piece in: no road starts that
// maker. The row ends only when the handed-in piece passes the judge.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { holdRuled } from './lib/floor-hold.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { talkShelf } from './lib/talk-shelf.mjs';

const TALK = { id: 'f1', state: 'confirmed', stands: false,
  asker: 'creative-director', to: 'web-developer',
  ruler: 'managing-director', turns: [{ by: 'managing-director',
    kind: 'ruling', text: 'Cut the second panel.' }] };

test('ruled against: one row until the new piece passes', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'floor-row-'));
  const order = path.join(root, 'job-1', 'order.json');
  const out = path.join(root, 'job-1', 'floor', 'home.verdict.json');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(order, '{"jobNumber":"job-1"}');
  fs.writeFileSync(out, '{"talk":{"id":"f1"}}');
  talkShelf(path.dirname(out)).put(TALK);
  const a = { out, job: 'job-1', root, kind: 'page', subject: 'home' };
  const rows = () => {
    const file = path.join(root, 'job-1', 'people', 'held.json');
    return fs.existsSync(file)
      ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
  };
  holdRuled(a, TALK);
  holdRuled(a, TALK);
  assert.equal(rows().length, 1);
  assert.match(rows()[0].why, /web-developer hands in a new piece/);
  assert.match(rows()[0].why, /Hand it in with: /);
  assert.match(rows()[0].why, /Cut the second panel\./);
  // a release buys no piece: the row stays
  await releaseRow(order, 'job-1', { matter: 'f1', words: 'Seen.',
    by: 'account-manager' });
  assert.equal(rows().length, 1);
  const passed = { ...TALK, acted: '2026-12-27T00:00:00Z' };
  talkShelf(path.dirname(out)).put(passed);
  holdRuled(a, passed);
  assert.deepEqual(rows(), []);
});
