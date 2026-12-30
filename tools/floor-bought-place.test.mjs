// No floor tool keeps what it buys inside the code folder, where a
// redeploy takes it away and it is bought again.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { floorPartsDir, paidPlace } from './lib/bought-place.mjs';

const REPO = fileURLToPath(new URL('..', import.meta.url));
const jobs = fs.mkdtempSync(path.join(os.tmpdir(), 'paid-jobs-'));
process.env.MF_JOBS_ROOT = jobs;
const INSIDE = path.join(REPO, 'lab/nowhere/v.json');

test('a place inside the code folder is refused', () => {
  assert.throws(() => paidPlace(INSIDE), /inside the code folder/);
  assert.throws(() => paidPlace(REPO), /inside the code folder/);
  assert.equal(paidPlace(path.join(jobs, 'v.json')),
    path.join(jobs, 'v.json'));
});

test('floor guideline parts lie in the job folder', () => {
  assert.equal(floorPartsDir('INT-x'),
    path.join(jobs, 'internal/INT-x/floor-parts'));
  assert.throws(() => floorPartsDir('INT-x', path.join(REPO, 'parts')),
    /inside the code folder/);
});

test('each floor judge tool refuses before it asks anything', async () => {
  const asked = () => { throw new Error('a judge was asked'); };
  const gate = await import('./floor-gate.mjs');
  await assert.rejects(gate.floorVerdict({ out: INSIDE }, { judge: asked,
    ensure: asked }), /inside the code folder/);
  const all = await import('./floor-all.mjs');
  await assert.rejects(async () => all.main(['--kind', 'logo',
    '--job', 'INT-x', '--subject', 's',
    '--out', INSIDE, '--ours', 'a.png']), /inside the code folder/);
  const social = await import('./floor-social.mjs');
  await assert.rejects(social.main(['--job', 'INT-x', '--subject', 's',
    '--out', INSIDE, '--business', 'B', '--copy', 'c', '--piece', 'p',
    '--brief', 'b',
    '--ours', 'a.png', '--rivals', 'b.png', 'c.png']),
  /inside the code folder/);
});

test('every floor tool that asks a model names its paid place', () => {
  const tools = fs.readdirSync(path.join(REPO, 'tools'))
    .filter((f) => /^floor.*\.mjs$/.test(f) && !f.includes('.test.'));
  const bad = tools.filter((f) => {
    const s = fs.readFileSync(path.join(REPO, 'tools', f), 'utf8');
    return /claudeAsk|marketingFloorGuidelines/.test(s)
      && !/paidPlace\(|floorPartsDir\(/.test(s);
  });
  assert.deepEqual(bad, []);
  assert.ok(tools.length >= 3, tools.join());
});
