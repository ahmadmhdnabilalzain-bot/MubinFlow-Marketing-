// The real call needs a model: every question the contact check puts,
// to whichever seat, names that seat's model from org/runtime.json.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { contactStep } from './lib/contact-check.mjs';

const { models } = JSON.parse(fs.readFileSync(new URL('../org/runtime.json',
  import.meta.url), 'utf8'));

function order() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'contact-model-'));
  fs.mkdirSync(path.join(dir, 'b', 'en'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'b', 'en', 'index.html'),
    '<html><body><a href="tel:+97140000000">Call us</a></body></html>');
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ orderId: 'o1', client: 'Sample',
    ownSite: true, records: [{ artifact: 'website-build', buildDir: 'b' }] }));
  return { file, dir };
}

test('each question names its seat\'s model', async () => {
  const { file, dir } = order();
  const asked = [];
  const ask = async (q) => {
    asked.push([q.step, q.model]);
    const body = q.step === 'contact-sign' ? { sign: true }
      : { summary: 'Read.', findings: [] };
    return { text: JSON.stringify(body), costUsd: 0, model: q.model };
  };
  await contactStep({ file, jobNumber: 'J-1',
    deps: { ask, jobsRoot: dir } });
  assert.deepEqual(asked, [['contact-check', models['cro-specialist']],
    ['contact-sign', models['creative-director']]]);
});
