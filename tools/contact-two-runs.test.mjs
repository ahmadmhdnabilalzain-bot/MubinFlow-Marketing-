// Two processes on one order at once: one row, one talk, nothing bought
// twice. Each is a run of its own of the real step. USD 0.
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';

const root = new URL('..', import.meta.url).pathname;
const lib = (name) => new URL(`./lib/${name}`, import.meta.url).href;
const RUN = `
import fs from 'node:fs';
import '${lib('open-hold-for-tests.mjs')}';
import { contactStep } from '${lib('contact-check.mjs')}';
import { withOutcome } from '${lib('run-outcome.mjs')}';
const [file, log] = process.argv.slice(2);
const ask = async (a) => {
  fs.appendFileSync(log, a.step + '\\n');
  await new Promise((r) => setTimeout(r, 700));
  return { costUsd: 0, model: 'm', text: a.step === 'contact-sign'
    ? '{"sign":true}' : JSON.stringify({ summary: 'Read.', leads: [],
      findings: [{ page: 'index.html', problem: 'Vague call',
        evidence: 'Go', recommendation: 'Say Call us',
        owner: 'copywriter', kind: 'judgement' }] }) };
};
const out = await withOutcome(file, () => contactStep({ file,
  jobNumber: 'J', deps: { ask, jobsRoot: process.argv[4] } }), 'J');
console.log('OUT ' + JSON.stringify(out));
`;
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

test('two processes at once buy once and file once', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'two-'));
  fs.mkdirSync(path.join(dir, 'b'));
  fs.writeFileSync(path.join(dir, 'b', 'index.html'),
    '<html><body><a href="tel:1">Go</a></body></html>');
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ orderId: 'o', client: 'S',
    records: [{ artifact: 'website-build', buildDir: 'b' }] }));
  const script = path.join(dir, 'run.mjs');
  fs.writeFileSync(script, RUN);
  const log = path.join(dir, 'log');
  const one = () => new Promise((done, fail) => execFile(process.execPath,
    ['--import', 'tsx', script, file, log, dir], { cwd: root },
    (e, out) => (e ? fail(e) : done(/OUT (.*)/.exec(out)[1]))));
  const outs = await Promise.all([one(), one()]);
  const asked = fs.readFileSync(log, 'utf8').trim().split('\n');
  assert.deepEqual(asked.sort(), ['contact-check', 'contact-sign'],
    outs.join(' '));
  const order = read(file);
  assert.equal(order.contactTalks.length, 1);
  assert.equal(order.contactChecks.length, 1);
});
