// `init` never silently overwrites an order file: refused when
// anything is recorded beyond init; else the old file is kept.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { signedIntake } from './lib/intake-testkit.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const tool = path.join(root, 'tools/visual-flow.mjs');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vinitex-'));
const flow = (...a) => spawnSync('node', [tool, ...a],
  { encoding: 'utf8' });
const intake = path.join(dir, 'intake.json');
fs.writeFileSync(intake, JSON.stringify(signedIntake()));
const init = (f) => flow('init', f, '--intake', intake,
  '--client', 'demo-bakery', '--order-id', 'o-1');
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

test('init refuses to overwrite an order with a record', () => {
  const f = path.join(dir, 'a.json');
  assert.equal(init(f).status, 0);
  const o = read(f);
  o.records = [{ step: 'x' }];
  fs.writeFileSync(f, JSON.stringify(o));
  const before = fs.readFileSync(f, 'utf8');
  const r = init(f);
  assert.notEqual(r.status, 0);
  assert.match(r.stdout, /ORDER-EXISTS-RECORDED/);
  assert.equal(fs.readFileSync(f, 'utf8'), before);
});

test('init re-opens an untouched order and keeps the old file', () => {
  const f = path.join(dir, 'b.json');
  assert.equal(init(f).status, 0);
  const before = fs.readFileSync(f, 'utf8');
  const r = init(f);
  assert.equal(r.status, 0, r.stdout);
  const kept = fs.readdirSync(path.join(dir, 'superseded-orders'))
    .filter((n) => n.endsWith('-b.json'));
  assert.equal(kept.length, 1);
  assert.equal(fs.readFileSync(path.join(dir, 'superseded-orders',
    kept[0]), 'utf8'), before);
});
