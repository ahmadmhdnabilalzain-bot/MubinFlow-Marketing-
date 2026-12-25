// The manager who rules is shown the client's brief and the client's own
// words, whatever channel asks (LEDGER 5dp). Seen at the model door, on a
// stand-in command: no channel has to remember it.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { tempDir } from './lib/cards-test-kit.mjs';
import { claudeAsk } from './lib/claude-ask.mjs';
import { asRuling } from './lib/ruling-model.mjs';
import { writeCap, withUsage } from './lib/usage.mjs';

const dir = tempDir('ruling-case-');
const bin = path.join(dir, 'bin');
const seen = path.join(dir, 'seen');
fs.mkdirSync(bin);
fs.writeFileSync(path.join(bin, 'claude'), `#!/usr/bin/env node
const a = process.argv.slice(2);
const model = a[a.indexOf("--model") + 1];
let inp = "";
process.stdin.on("data", (d) => (inp += d));
process.stdin.on("end", () => {
  require("fs").writeFileSync(${JSON.stringify(seen)}, inp);
  console.log(JSON.stringify({ type: "result", result: "ok",
    total_cost_usd: 0.01, session_id: "s", modelUsage: { [model]: {} },
    usage: { input_tokens: 5, output_tokens: 5 } }));
});
`, { mode: 0o755 });
process.env.PATH = `${bin}${path.delimiter}${process.env.PATH}`;
process.env.MF_JOBS_ROOT = path.join(dir, 'jobs');
process.env.MF_WARM_FILE = path.join(dir, 'warm.json');

const job = (name, files) => {
  const at = path.join(process.env.MF_JOBS_ROOT, 'internal', name);
  writeCap(at, 100);
  for (const [file, value] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(at, file)), { recursive: true });
    fs.writeFileSync(path.join(at, file), typeof value === 'string'
      ? value : JSON.stringify(value));
  }
  return name;
};

const sent = async (name, run) => {
  await withUsage({ job: name, step: 'talk', role: 'account-manager',
    service: 'logo-and-identity' }, () => run(() => claudeAsk({
    model: 'claude-sonnet-5-6', system: 'You answer.', task: 'Rule on it.',
    channel: 'direction' })));
  return fs.readFileSync(seen, 'utf8');
};

const LONG = 'Open at seven, never six. '.repeat(700).trim();

test('a ruling carries the signed brief and the client\'s words, whole',
  async () => {
    const name = job('INT-full', { 'docs/client-brief.json': {
      envelope: { status: 'signed-off', signOff: {}, clientApproval: {},
        version: 2, date: '2026-12-01' }, body: { aim: 'THE BRIEF AIM' } },
    'order.json': { intake: { kind: 'chat', file: 'intake.json' },
      amendments: [{ date: '2026-12-01', by: 'client', said: LONG,
        changes: [] }] } });
    const got = await sent(name, asRuling);
    assert.ok(got.includes('THE BRIEF AIM'));
    assert.ok(got.includes(LONG));
  });

test('where the order has none yet, the reason is said', async () => {
  const got = await sent(job('INT-early', {}), asRuling);
  assert.match(got, /No signed client brief goes with this ruling: .*brief/);
  assert.match(got, /the order has no order\.json yet/);
  assert.doesNotMatch(got, /none on file/);
});

test('a call that is no ruling is left as it was made', async () => {
  const got = await sent(job('INT-plain', {}), (go) => go());
  assert.doesNotMatch(got, /client's brief/);
});
