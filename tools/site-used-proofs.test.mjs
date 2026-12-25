// The producer's call for a code-built site document (4sm): bought once
// over restarts, asked twice and then stopped when silent, and it goes
// through the model seam when no stand-in seat is given.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { usedRows } from './lib/site-used.mjs';

const AT = 'assessment-website@1';
const ASK = [`add to \`used\` your own sentence for ${AT}: what you took `
  + 'from it, or `wrong` true and what is wrong'];
const SAID = JSON.stringify({ [AT]: { words: 'It puts the menu first.' } });

const store = (turns = []) => ({ list: async (_c, kind) => ({ ok: true,
  records: kind === 'consult' ? [{ record: { channel: 'hand-over',
    opener: 'account-manager', turns,
    ref: { artifact: 'assessment-website', version: 1 } } }]
    : [{ record: { body: { finding: 'the menu is hidden' } } }] }) });

const dir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'used-'));
const run = (ctx, w = { client: 'c1', store: store() }) =>
  usedRows(ctx, w, 'website-brief', 'account-manager', ASK);

test('a restart reuses the answer and buys nothing', async () => {
  const cacheDir = dir();
  let calls = 0;
  const seat = async () => { calls += 1; return SAID; };
  const first = await run({ cacheDir, seat });
  const again = await run({ cacheDir, seat });
  assert.deepEqual(again, first);
  assert.equal(calls, 1);
});

test('what the maker answers is put to the producer again', async () => {
  const cacheDir = dir();
  const asked = [];
  const seat = async (s) => { asked.push(s.task); return SAID; };
  await run({ cacheDir, seat });
  await run({ cacheDir, seat }, { client: 'c1', store: store([
    { by: 'web-developer', kind: 'answer', text: 'The menu is moved.' }]) });
  assert.equal(asked.length, 2);
  assert.match(asked[1], /The menu is moved/);
});

test('a silent seat is asked twice, then the work stops', async () => {
  let calls = 0;
  const seat = async () => { calls += 1; return '{}'; };
  await assert.rejects(run({ cacheDir: dir(), seat }),
    /account-manager .*no sentence.*twice/);
  assert.equal(calls, 2);
});

test('with no stand-in seat the call goes to the model seam', async () => {
  const seen = [];
  const ask = async (c) => { seen.push(c.channel); return { text: SAID }; };
  const ctx = { cacheDir: dir(), jobNumber: 'C-0001-J001',
    jobsRoot: dir(), file: path.join(dir(), 'order.json') };
  fs.writeFileSync(ctx.file, '{"client":"c1","records":[]}\n');
  await run({ ...ctx, ask });
  assert.deepEqual(seen, ['hand-over']);
  // and with no seam given either, it reaches the model, which a test
  // run refuses: never a crash on a missing function
  await assert.rejects(run({ ...ctx, cacheDir: dir() }),
    (e) => !/is not a function/.test(e.message));
});
