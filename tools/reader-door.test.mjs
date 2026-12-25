// The search reader's path through the door (w-meaning-search): it
// carries no role's pool, so nothing that makes or judges may use it.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { PHRASE_SYSTEM, PICK_SYSTEM, READER_SYSTEMS }
  from './lib/reader-prompts.mjs';
import { gatedReader, withUsage } from './lib/usage.mjs';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'reader-'));
const ctx = { job: 'INT-reader', step: 's', role: 'copywriter', root,
  services: ['social-content'], spend: { file: path.join(root, 's.jsonl') } };
const spec = (system, prompt = 'q') => ({ model: 'claude-sonnet-5-6',
  system, prompt });
const answers = (text) => async () => ({ text, costUsd: 0.001 });
const call = (s, send) => withUsage(ctx, () => gatedReader(s, send));
const lines = () => fs.readFileSync(path.join(root, 'internal', 'INT-reader',
  'usage.jsonl'), 'utf8').trim().split('\n').map(JSON.parse);

test('a making or a judging call cannot use the reader path', async () => {
  let sent = 0;
  const send = async () => { sent += 1; return { text: '[1]' }; };
  for (const system of ['Write the home page for this client.',
    'Judge this work against the checklist: pass or fail.',
    `${PICK_SYSTEM} Then write the caption.`, '']) {
    await assert.rejects(call(spec(system), send),
      /making or judging call goes through the door/);
  }
  await assert.rejects(call(spec(PICK_SYSTEM, 'x'.repeat(200_000)), send),
    /its own prompts only/);
  assert.equal(sent, 0);
});

test('only a short list comes back, never a piece or a verdict', async () => {
  assert.equal(await call(spec(PICK_SYSTEM), answers('Sure: [3, 1]')),
    '[3,1]');
  for (const text of ['PASS', 'Here is your caption: Summer is here.',
    JSON.stringify(['x'.repeat(400)]), '[{"verdict":"pass"}]']) {
    await assert.rejects(call(spec(PHRASE_SYSTEM), answers(text)));
  }
});

test('its usage line is its own kind and carries no pool', async () => {
  await call(spec(READER_SYSTEMS[0]), answers('["a"]'));
  const last = lines().at(-1);
  assert.equal(last.outcome, 'ok');
  assert.equal(last.door, 'search-reader');
  assert.equal(last.delivered, true);
  assert.equal(last.pool, undefined);
});

test('only the reader in the runner calls the reader path', () => {
  const uses = [];
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory() && !/node_modules|dist|\.next|tests/.test(e.name)) {
        walk(p);
      } else if (/(?<!\.d)\.(ts|mjs)$/.test(e.name)
        && !e.name.endsWith('.test.mjs')
        && /(?<!function )\bgatedReader\(/.test(fs.readFileSync(p, 'utf8'))) {
        uses.push(p.split(path.sep).join('/'));
      }
    }
  };
  for (const d of ['tools', 'packages', 'apps']) walk(d);
  assert.deepEqual(uses, ['packages/runner/src/sorter.ts']);
});
