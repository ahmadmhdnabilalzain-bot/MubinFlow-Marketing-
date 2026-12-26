// A run that dies after the picture's answer and before it is on file: the
// next run collects the same take and sends nothing new. The real card
// preview through the real paid door, over a stand-in provider.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import run from './fixtures/preview-kill-card.mjs';

test('killed between answer and filing: collected, not sent', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'collect-'));
  process.env.MF_JOBS_ROOT = path.join(dir, 'jobs');
  const real = fs.writeFileSync;
  let died = false;
  fs.writeFileSync = (to, ...a) => {
    if (!died && /picture-1\.png/.test(String(to))) {
      died = true;
      throw new Error('stopped');
    }
    return real.call(fs, to, ...a);
  };
  try { await run(dir, 'door-pass', () => {}); } finally {
    fs.writeFileSync = real;
  }
  assert.ok(died, 'the picture was never filed');
  const row = await run(dir, 'door-pass', () => {});
  const sent = fs.readFileSync(path.join(dir, 'fal.log'), 'utf8')
    .split('\n').filter(Boolean).length;
  assert.equal(sent, 1, JSON.stringify(row));
  assert.equal(row.outcome, 'passed', JSON.stringify(row));
});
