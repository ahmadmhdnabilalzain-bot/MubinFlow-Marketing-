// A hold that comes from an unfinished hand-over talk is filed under the
// talk's own name, so releasing its row takes the talk up again.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { releaseRow } from './lib/talk-release.mjs';
import { usedRows } from './lib/site-used.mjs';

const AT = 'assessment-website@1';
const ASK = [`add to \`used\` your own sentence for ${AT}: what you took `
  + 'from it, or `wrong` true and what is wrong'];
const json = (v) => JSON.stringify(v);
const store = { list: async () => ({ ok: true, records: [{ record: {
  body: { finding: 'the menu is hidden' },
  envelope: { author: 'web-developer' } } }] }) };
const BUILT = { envelope: { builtFrom: [] }, body: { aim: 'the menu' } };

/** The producer doubts, is never satisfied, and never confirms. */
const seat = async (s) => {
  if (s.step === 'used-answer') return json({ wrong: false, words: 'It is.' });
  if (s.step === 'used-read') return json({ settled: false, words: 'No.' });
  if (s.step === 'used-rule') return json({ stands: true, words: 'Build.' });
  if (s.step === 'used-have') return json({ confirmed: false, words: 'No.' });
  return json({ [AT]: { words: 'It names no menu.', wrong: true },
    own: { wrong: false } });
};

test('releasing a held hand-over row reopens its talk', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'used-rel-'));
  const file = path.join(dir, 'order.json');
  const ctx = { order: { jobNumber: 'J1', talks: [] }, seat,
    cacheDir: path.join(dir, 'cache') };
  ctx.save = () => fs.writeFileSync(file, json(ctx.order));
  const got = await usedRows(ctx, { client: 'c1', store }, 'website-brief',
    'account-manager', ASK, BUILT);
  assert.ok(got.hold, 'the work waits');
  const [row] = ctx.order.approvals;
  const turns = () => JSON.parse(fs.readFileSync(file, 'utf8')).talks[0];
  const before = turns().turns.length;
  await releaseRow(file, 'J1', { matter: row.matter, words: 'Look again.',
    by: 'account-manager' });
  assert.ok(turns().turns.length > before, `${row.matter}: not reopened`);
});
