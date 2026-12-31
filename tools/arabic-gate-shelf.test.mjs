// The live Arabic gates file their talks under the job, so a stopped run
// is taken up. The real gate runs; the model seats and the two checkers
// are stand-ins.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { ALL_POINTS } from './lib/points-testkit.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'gate-shelf-'));
const AR = 'سجّل الدخول إلى حسابك.';
const LINES = [{ id: 'a', ar: AR, en: 'Sign in to your account.' }];

/** A repository holding only what the gate runs: a seat that never
 * lets the text through, and the models' table. */
function standInRepo() {
  const root = tmp();
  fs.mkdirSync(path.join(root, 'tools'));
  fs.mkdirSync(path.join(root, 'org'));
  fs.copyFileSync('org/runtime.json', path.join(root, 'org/runtime.json'));
  fs.writeFileSync(path.join(root, 'tools/claude-seat.mjs'), `
import fs from 'node:fs';
const a = (f) => process.argv[process.argv.indexOf(f) + 1];
const role = a('--role'), task = fs.readFileSync(a('--task'), 'utf8');
// points only where the call asks for them, as a real seat does
const points = task.includes('"points"') ? ${JSON.stringify(ALL_POINTS)}
  : undefined;
const last = points ? '\\nPOINTS: ' + JSON.stringify(points) : '';
fs.writeFileSync(a('--out'), /The ruling on the text/.test(task)
  ? 'CONFIRMED: yes\\nSAID: I have it.' + last
  : /did not agree/.test(task)
  ? JSON.stringify({ stands: false, words: 'It stays held.', points })
  : role === 'copywriter'
    ? 'LINE a: ${AR}\\n'
      + 'SAID: I kept the wording.'
    : 'VERDICT: faults\\nSAID: The wording must change.\\n'
      + 'FAULT a: the wording is wrong');
`);
  return `${root}/`;
}

let server;
test.before(async () => {
  server = http.createServer((q, r) => r.end('{"matches":[]}'));
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  process.env.LANGUAGETOOL_PORT = String(server.address().port);
  const camel = path.join(tmp(), 'camel');
  fs.writeFileSync(camel, '#!/bin/sh\ncat >/dev/null\necho "[]"\n');
  fs.chmodSync(camel, 0o755);
  process.env.ARABIC_TOOLS_PYTHON = camel;
});
test.after(() => server.close());

function filed(jobs, job) {
  const dir = path.join(jobs, 'internal', job, 'talks', 'arabic-gate');
  return fs.readdirSync(dir).map((f) =>
    JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
}
function ruled(talks) {
  const t = talks.find((x) => x.asker === 'arabic-editor');
  assert.equal(t.state, 'confirmed');
  assert.deepEqual(t.turns.filter((x) => x.kind === 'ruling')
    .map((x) => x.by), ['creative-director']);
}

test('the website page gate files its talk', async () => {
  const { livePageGate } = await import('./lib/site-arabic-gate.mjs');
  const jobs = tmp();
  const gate = livePageGate({ root: standInRepo(), jobNumber: 'INT-1',
    jobsRoot: jobs, brand: 'Demo' });
  assert.equal((await gate(LINES, 'website-copy-home')).approved, false);
  ruled(filed(jobs, 'INT-1'));
});

test('the headline gate files its talk', async () => {
  const { liveGate } = await import('./lib/arabic-headlines.mjs');
  const jobs = tmp();
  const gate = liveGate({ root: standInRepo(), jobNumber: 'INT-2',
    jobsRoot: jobs });
  assert.equal((await gate(LINES)).approved, false);
  ruled(filed(jobs, 'INT-2'));
});

test('the social gate files its talk', async () => {
  const { liveArabicGate } = await import('./lib/social-arabic-live.mjs');
  const jobs = tmp();
  const gate = liveArabicGate({ jobsRoot: jobs, jobOf: () => 'INT-3',
    repo: standInRepo() });
  assert.equal((await gate(LINES, { o: 'ord-1', id: 'p1' })).approved, false);
  ruled(filed(jobs, 'INT-3'));
});

test('a client job\'s held Arabic lies in the client\'s folder', async () => {
  const { livePageGate } = await import('./lib/site-arabic-gate.mjs');
  const jobs = tmp();
  const home = path.join(jobs, 'clients', 'C-0001', 'jobs', 'C-0001-J001-x');
  fs.mkdirSync(home, { recursive: true });
  const gate = livePageGate({ root: standInRepo(),
    jobNumber: 'C-0001-J001', jobsRoot: jobs, brand: 'Demo' });
  assert.equal((await gate(LINES, 'website-copy-home')).approved, false);
  assert.ok(fs.readdirSync(path.join(home, 'arabic-held')).length > 0);
  assert.equal(fs.existsSync(path.join(jobs, 'internal')), false);
});
