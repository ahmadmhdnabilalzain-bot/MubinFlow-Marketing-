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
import { had, ruled } from './lib/had-testkit.mjs';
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

const put = (name, text) => {
  const at = path.join(dir, name);
  fs.writeFileSync(at, text);
  return at;
};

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
    // every paper the order names is there: none unread may be paid for
    const intake = path.join(process.env.MF_JOBS_ROOT, 'internal',
      'INT-full', 'intake.json');
    const name = job('INT-full', { 'intake.json': {},
      'docs/client-brief.json': {
      envelope: { status: 'signed-off', signOff: {}, clientApproval: {},
        version: 2, date: '2026-12-01' }, body: { aim: 'THE BRIEF AIM' } },
    'order.json': { intake: { kind: 'chat', file: intake },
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

test('a ruling carries the work as it stands now, whatever the prompt',
  async () => {
    const { settle } = await import('./lib/talks.mjs');
    const name = job('INT-work', {});
    const file = put('piece.txt', 'x');
    let version = 'THE FIRST DRAFT';
    let got;
    await settle([], { id: 'x/1', channel: 'direction', opener: 'copywriter',
      answerer: 'creative-director', about: 'Usable?', answer: 'Draft.',
      spent: true, work: () => ({ text: version, files: [file] }),
      rule: async () => {
        got = await sent(name, (go) => go());
        return ruled('Keep it.');
      },
      have: async () => had('I have it.'),
      read: async () => { throw new Error('never read'); },
      again: async () => { version = 'LATER'; return 'x'; } });
    // the call text arrives as JSON: its line ends are written out
    assert.match(got, /--- the work as it stands ---(\\n)+THE FIRST DRAFT/);
    assert.ok(got.includes(file));
  });

test('a seat with its own door is handed the same work and case', async () => {
  const { ruledTask } = await import('./lib/ruling-case.mjs');
  const got = await asRuling(async () => ruledTask('Rule on it.'),
    'THE LINES');
  assert.match(got, /^Rule on it\.\s+--- the work as it stands ---\s+THE/);
  assert.match(got, /--- the client's brief ---/);
  assert.equal(ruledTask('Plain.'), 'Plain.');
});
