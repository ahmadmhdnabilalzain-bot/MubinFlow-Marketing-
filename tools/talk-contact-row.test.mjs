// A contact check that stops on an unconfirmed talk tells the Account
// Manager at that stop, not only if the step happens to be run again.
import 'tsx';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { contactStep } from './lib/contact-check.mjs';
import { openRows } from './lib/held-rows.mjs';

/** A director who never signs; each seat is otherwise in order. */
const ask = async (q) => {
  const say = (b) => ({ costUsd: 0, model: 'm',
    text: typeof b === 'string' ? b : JSON.stringify(b) });
  if (q.step === 'contact-sign') {
    return say({ sign: false, why: 'a page was missed' });
  }
  if (q.step === 'contact-word') {
    return say(q.task.includes('"settled"')
      ? { settled: false, words: 'Say it again.' } : '1. It stands.');
  }
  if (q.step === 'contact-rule') {
    return say({ stands: true, words: 'File it as it is.' });
  }
  if (q.step === 'contact-have') {
    return say({ confirmed: false, words: 'Not yet.' });
  }
  return say({ summary: 'Read.', findings: [] });
};

test('a held contact check files its row at the first stop', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'contact-row-'));
  fs.mkdirSync(path.join(dir, 'b'));
  fs.writeFileSync(path.join(dir, 'b/index.html'),
    '<html><body><a href="tel:1">Go</a></body></html>');
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ orderId: 'o', client: 'Sample',
    records: [{ artifact: 'website-build', buildDir: 'b' }] }));
  const got = await contactStep({ file, jobNumber: 'J',
    deps: { ask, jobsRoot: dir } });
  assert.equal(got.ok, false, 'the check stopped');
  assert.equal(openRows(file, 'J').length, 1,
    `stopped and nobody is told: ${got.message}`);
});
