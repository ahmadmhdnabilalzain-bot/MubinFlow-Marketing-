// `init` and `reintake` file the signed intake under a name that says the
// same wherever a later command is started: never a bare name as typed.
process.env.MF_USAGE_SERVICE ??= 'website';
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { signedIntake } from './lib/intake-testkit.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tool = path.join(root, 'tools/visual-flow.mjs');
const flow = (cwd, ...a) => spawnSync('node', [tool, ...a],
  { encoding: 'utf8', cwd });
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const folder = (base) => fs.mkdtempSync(path.join(base, 'name-'));
const put = (dir, name) => fs.writeFileSync(path.join(dir, name),
  JSON.stringify(signedIntake()));
const WHO = ['--client', 'demo-bakery', '--order-id', 'o-1'];

test('a bare name typed in another folder is filed whole', () => {
  const dir = folder(os.tmpdir());
  put(dir, 'intake.json');
  const order = path.join(dir, 'order.json');
  const r = flow(dir, 'init', order, '--intake', 'intake.json', ...WHO);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(read(order).intake.file, path.join(dir, 'intake.json'));
  put(dir, 'next.json');
  const again = flow(dir, 'reintake', order, '--intake', 'next.json');
  assert.equal(again.status, 0, again.stdout + again.stderr);
  assert.equal(read(order).intake.file, path.join(dir, 'next.json'));
  assert.equal(read(order).intakeHistory[0].replacedBy,
    path.join(dir, 'next.json'));
});

test('a file in the repository is filed from its root', (t) => {
  const dir = folder(root);
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  put(dir, 'intake.json');
  const order = path.join(dir, 'order.json');
  const r = flow(dir, 'init', order, '--intake', 'intake.json', ...WHO);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(read(order).intake.file,
    `${path.basename(dir)}/intake.json`);
});

test('a file that is not there is refused', () => {
  const dir = folder(os.tmpdir());
  const order = path.join(dir, 'order.json');
  const r = flow(dir, 'init', order, '--intake', 'intake.json', ...WHO);
  assert.equal(r.status, 1);
  assert.equal(fs.existsSync(order), false);
});
