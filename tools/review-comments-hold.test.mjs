// Under the owner's judging hold: the check of a piece against the
// client's standing wishes still runs (it is our own check of the
// client's words, not a held review), and a website's change request is
// read with no social order joined. The command line is a stand-in.
import './lib/gate-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { claudeAsk } from './lib/claude-ask.mjs';
import { judgingHeld } from './lib/judging-hold.mjs';
import { commentPorts } from './lib/social-comment-ports.mjs';
import { CAP_FILE, jobDir } from './lib/usage.mjs';
import { ALL_POINTS } from './lib/points-testkit.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'comments-hold-'));
const answerOf = (text) => `{"type":"result","result":${
  JSON.stringify(text)},"modelUsage":{"MODEL":{}},"usage":{`
  + '"input_tokens":1,"output_tokens":1},"total_cost_usd":0.01}';

/** A `claude` that answers as the asked model: `text`, or, asked to
 * confirm the reading it was handed, the maker's yes. */
function standIn(text) {
  const yes = answerOf(JSON.stringify({ settled: true,
    words: 'I have it and use it.', points: ALL_POINTS }));
  fs.writeFileSync(path.join(dir, 'claude'), `#!/usr/bin/env node
const at = process.argv.indexOf('--model');
const fs = require('fs');
// a long system prompt is passed in a file
const file = process.argv.indexOf('--system-prompt-file');
let asked = process.argv.join(' ')
  + (file < 0 ? '' : fs.readFileSync(process.argv[file + 1], 'utf8'));
process.stdin.on('data', (d) => { asked += d; }).on('end', () =>
  process.stdout.write((asked.includes('Confirm or not')
    ? ${JSON.stringify(yes)} : ${JSON.stringify(answerOf(text))})
    .replace('MODEL', process.argv[at + 1])));
`, { mode: 0o755 });
  process.env.PATH = `${dir}${path.delimiter}${process.env.PATH}`;
}
const store = () => {
  const all = new Map();
  return { get: async (c, k) => all.get(`${c}/${k}`),
    put: async (c, k, v) => void all.set(`${c}/${k}`, v),
    list: async (c, p) => [...all].filter(([k]) => k.startsWith(`${c}/${p}`))
      .map(([k, value]) => ({ key: k.slice(c.length + 1), value })) };
};
const ports = (records) => commentPorts({ records, ask: claudeAsk,
  base: dir, jobsRoot: path.join(dir, 'jobs'),
  jobOf: (o) => `INT-comments-${o || 'site'}`,
  briefOf: async () => ({ business: 'Test Shop', sector: 'retail',
    goals: ['sales'], tone: 'plain' }) });

test('the wish check is not stopped by the judging hold', async () => {
  assert.equal(judgingHeld(), true);
  standIn('{"broken":[{"n":1,"why":"it names a price"}]}');
  const records = store();
  await records.put('client-wishes', 'c1', { wishes: [
    { id: 'w1', say: 'never name a price' }], facts: [] });
  const found = await ports(records).wishFaults('c1', 'o1',
    { caption: 'Fresh bread today' }, 'p1');
  assert.equal(found.length, 1);
  assert.match(found[0], /never name a price.*it names a price/);
});

test('a website change request is read with no social order', async () => {
  standIn('{"wishes":[],"facts":[],"lessons":[],"questions":[],'
    + '"changes_piece":true}');
  const records = store();
  const { comments } = ports(records);
  await comments.file({ client: 'c2', id: 'site-1', words: 'Bigger photo',
    at: '2026-12-22T10:00:00Z', piece: 'J1', order: '',
    service: 'website' });
  const read = await comments.readAll('c2');
  assert.equal(read.length, 1);
  assert.equal(read[0].row.service, 'website');
});

test('reading a comment sets no cap on the order\'s own job', async () => {
  standIn('{"wishes":[],"facts":[],"lessons":[],"questions":[],'
    + '"changes_piece":false}');
  const records = store();
  const { comments } = ports(records);
  await comments.file({ client: 'c3', id: 'a1', words: 'Lovely',
    at: '2026-12-22T10:00:00Z', piece: 'p1', order: 'o9',
    service: 'social' });
  assert.equal((await comments.readAll('c3')).length, 1);
  assert.equal(fs.existsSync(path.join(jobDir(path.join(dir, 'jobs'),
    'INT-comments-o9'), CAP_FILE)), false);
});
