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

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'comments-hold-'));
/** A `claude` that answers every call with `text`, as the asked model. */
function standIn(text) {
  const reply = `{"type":"result","result":${JSON.stringify(text)},`
    + '"modelUsage":{"MODEL":{}},"usage":{"input_tokens":1,'
    + '"output_tokens":1},"total_cost_usd":0.01}';
  fs.writeFileSync(path.join(dir, 'claude'), `#!/usr/bin/env node
const at = process.argv.indexOf('--model');
const full = { opus: 'claude-opus-5-6', sonnet: 'claude-sonnet-5-6',
  haiku: 'claude-haiku-5-5' };
process.stdin.resume().on('end', () => process.stdout.write(
  ${JSON.stringify(reply)}.replace('MODEL', full[process.argv[at + 1]])));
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
    { id: 'w1', say: 'never name a price', at: '2026-12-22T10:00:00Z' }],
  facts: [] });
  const found = await ports(records).wishFaults('c1', 'o1',
    { caption: 'Fresh bread today' });
  assert.equal(found.length, 1);
  assert.match(found[0], /never name a price.*it names a price/);
});

test('a website change request is read with no social order', async () => {
  standIn('{"wishes":[],"facts":[],"lessons":[],"questions":[],'
    + '"changesPiece":true}');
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
    + '"changesPiece":false}');
  const records = store();
  const { comments } = ports(records);
  await comments.file({ client: 'c3', id: 'a1', words: 'Lovely',
    at: '2026-12-22T10:00:00Z', piece: 'p1', order: 'o9',
    service: 'social' });
  assert.equal((await comments.readAll('c3')).length, 1);
  assert.equal(fs.existsSync(path.join(jobDir(path.join(dir, 'jobs'),
    'INT-comments-o9'), CAP_FILE)), false);
});
