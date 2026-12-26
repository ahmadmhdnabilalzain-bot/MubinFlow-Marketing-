// Every paid call of the tools goes through the door that keeps what was
// paid: a file that sends one either keeps its answer there or is named
// here. A new sender fails this test until it does one or the other.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { BY_HAND as HAND } from './fixtures/by-hand.mjs';
import { claudeAsk } from './lib/claude-ask.mjs';
import { command } from './lib/paid-answers.mjs';
import { writeCap, withUsage } from './lib/usage.mjs';
import { tempDir } from './lib/cards-test-kit.mjs';

const SENDS = new RegExp('(?<![.\\w])(spawnClaude|gatedFetch|gatedHttp|'
  + 'geminiFetch)\\(|\\brunFalOp\\b|=\\s*gatedFetch\\b|'
  + '\\.generate\\(\\{ \\.\\.\\.');
// the store of paid answers, or for a machine the record of its rental
const KEEPS = /(?<![.\w])(answeredMedia|answered|rentedAlready)\(/;
const SKIP = /testkit|standin|-scan\.mjs|\.test\.|-live\.|scenario|\.d\.mts$/;

/** Senders with no kept answer, each by its kind; each kind is tested. */
const NAMED = {
  // starts or carries a call for another file, which is walked itself
  'lib/claude-spawn.mjs': 'transport',
  'lib/usage.mjs': 'transport',
  'lib/gemini-door.mjs': 'transport',
  // asks only a service on this machine: nothing is paid
  'lib/arabic-tools-tier.mjs': 'local',
  'lib/host-smoke-phases.mjs': 'local',
  'lib/host-smoke-world.mjs': 'local',
  'lib/languagetool-server.mjs': 'local',
  'health-while-checking.mjs': 'local',
  // reads, or takes a free file
  'usage-report.mjs': 'reads',
  'lib/scheduler-wiring.mjs': 'reads',
  'lib/voice-cast.mjs': 'reads',
  'lib/visit/money.mjs': 'reads',
  'lib/spend-fal.mjs': 'reads',
  'lib/social-layers.mjs': 'reads',
  // experiments: by hand, never by the program
  'lib/door-ab-run.mjs': 'by hand',
  'social-briefing-ask.mjs': 'by hand',
  // pictures for our own screens, made by hand into the repository
  'app-art.mjs': 'by hand',
  'card-art.mjs': 'by hand',
  'effects-imagery.mjs': 'by hand',
  'template-art.mjs': 'by hand',
};

/** Paid and kept by the other branch's table (claude/w-paid-collected):
 * each leaves this list when it is joined, and the test below insists. */
const JOINING = ['lib/fal-scribe.mjs', 'lib/asset-3d/photo-model.mjs'];

function files(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (!/^(node_modules|tests|fixtures|talk-probes|live|lab)$/
        .test(e.name)) files(p, out);
    } else if (e.name.endsWith('.mjs') && !SKIP.test(e.name)) out.push(p);
  }
  return out;
}

const code = (text) => text.split('\n')
  .filter((l) => !/^\s*(\/\/|\*|\/\*|import )/.test(l)).join('\n');

const senders = () => files(import.meta.dirname)
  .filter((f) => SENDS.test(code(fs.readFileSync(f, 'utf8'))))
  .map((f) => path.relative(import.meta.dirname, f).split(path.sep)
    .join('/'));

const source = (name) => code(fs.readFileSync(
  path.join(import.meta.dirname, name), 'utf8'));
const of = (kind) => Object.keys(NAMED).filter((n) => NAMED[n] === kind);

test('a file that sends a paid call keeps its answer, or has a kind', () => {
  const bare = senders().filter((n) => !NAMED[n] && !JOINING.includes(n)
    && !KEEPS.test(source(n)));
  assert.deepEqual(bare, []);
});

test('every name is a file that still sends', () => {
  const sending = senders();
  assert.deepEqual([...Object.keys(NAMED), ...JOINING]
    .filter((n) => !sending.includes(n)), []);
  assert.deepEqual(JOINING.filter((n) => /queuedOnce\(/.test(source(n))), []);
  assert.deepEqual(Object.values(NAMED).filter((k) => !['transport',
    'local', 'reads', 'by hand'].includes(k)), []);
});

test('transport: every file that takes one is walked itself', () => {
  const takes = new RegExp('import[^;]*\\b(spawnClaude|gatedFetch|gatedHttp'
    + '|geminiFetch)\\b[^;]*from', 's');
  const walked = senders();
  const unseen = files(import.meta.dirname).filter((f) => takes.test(
    fs.readFileSync(f, 'utf8'))).map((f) => path.relative(
    import.meta.dirname, f).split(path.sep).join('/'))
    .filter((n) => !walked.includes(n));
  assert.deepEqual(unseen, []);
});

/** The sending lines of `name`, each with the two after it. */
const sends = (name) => source(name).split('\n')
  .flatMap((l, i, all) => (SENDS.test(l)
    ? [all.slice(i, i + 3).join('\n')] : []));

test('local: every address asked is this machine', () => {
  const named = of('local');
  assert.equal(named.length, 5);
  const bad = named.flatMap((name) => {
    const calls = sends(name);
    if (!calls.length) return [`${name}: no call seen`];
    return calls.filter((c) => !/http:\/\/127\.0\.0\.1:/.test(c))
      .map((c) => `${name}: ${c}`);
  });
  assert.deepEqual(bad, []);
});

/** The only calls of a reader that are not a plain GET: a free query. */
const FREE_POSTS = { 'usage-report.mjs': 'query: "{ myself { clientBalance' };

/** What is wrong with a reader's calls, if anything. */
function notReading(name) {
  const text = source(name);
  const posts = text.match(/method:\s*['"](?!GET)\w+['"]/g) ?? [];
  const free = FREE_POSTS[name];
  if (posts.length !== (free ? 1 : 0)) return [`${name}: ${posts}`];
  return free && (!text.includes(free) || text.includes('mutation'))
    ? [`${name}: not the free call`] : [];
}

test('reads: a GET, or a listed free call', () => {
  const named = of('reads');
  assert.equal(named.length, 6);
  assert.deepEqual(named.flatMap(notReading), []);
});

// the refusal of each is run by paid-by-hand.test.mjs, from the same list
test('by hand: every sender of the kind has a command that refuses', () => {
  assert.deepEqual(of('by hand'), Object.keys(HAND));
});

test('the model door hands every answer it buys to the store', async () => {
  const dir = tempDir('paid-door-');
  const calls = path.join(dir, 'calls');
  fs.mkdirSync(path.join(dir, 'bin'));
  fs.writeFileSync(path.join(dir, 'bin', 'claude'), `#!/bin/sh
cat >/dev/null
printf x >> ${calls}
echo '{"type":"result","result":"a name","total_cost_usd":0.01,'\\
'"session_id":"s","modelUsage":{"claude-sonnet-5-6":{}},"usage":{}}'
`, { mode: 0o755 });
  process.env.PATH = `${path.join(dir, 'bin')}${path.delimiter}${
    process.env.PATH}`;
  process.env.MF_JOBS_ROOT = path.join(dir, 'jobs');
  process.env.MF_WARM_FILE = path.join(dir, 'warm.json');
  writeCap(path.join(dir, 'jobs', 'internal', 'INT-door'), 10);
  const ask = () => command(() => withUsage({ job: 'INT-door', step: 's',
    role: 'logo-designer', service: 'logo-and-identity' }, () => claudeAsk({
    model: 'claude-sonnet-5-6', system: 'You answer.', work: 'draft',
    task: 'Name one bakery.', read: (text) => text })));
  await ask();
  await ask();
  assert.equal(fs.readFileSync(calls, 'utf8'), 'x');
});

/** The hand tools that send by themselves, and all that may import them. */
const BY_HAND = { 'door-ab-run.mjs': ['door-ab.mjs'],
  'social-briefing-ask.mjs': ['social-briefing-run.mjs'],
  'door-ab.mjs': [], 'social-briefing-run.mjs': [], 'app-art.mjs': [],
  'card-art.mjs': [], 'effects-imagery.mjs': [], 'template-art.mjs': [] };

test('no order or host road calls an experiment that sends by itself', () => {
  const all = files(import.meta.dirname).map((f) => [path.basename(f),
    fs.readFileSync(f, 'utf8')]);
  for (const [tool, may] of Object.entries(BY_HAND)) {
    const by = all.filter(([, text]) => new RegExp(
      `(from|import\\()\\s*['"][^'"]*/${tool.replace('.', '\\.')}['"]`)
      .test(text)).map(([name]) => name);
    assert.deepEqual(by.filter((n) => !may.includes(n)), [], tool);
  }
});
