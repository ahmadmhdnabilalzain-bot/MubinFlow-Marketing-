// An agent has one model everywhere, the one org/runtime.json gives it
// (owner, 5dh): no code writes a model's name beside an agent's.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const IDS = Object.keys(JSON.parse(fs.readFileSync(
  path.join(ROOT, 'org/runtime.json'), 'utf8')).models);
const AGENT = new RegExp(`['"](?:${IDS.join('|')})['"]`);
const MODEL = /['"]claude-(?:opus|sonnet)-[0-9][0-9-]*['"]/;
// the models past records were made on, kept so that they still hold
const HISTORY = new Set(['tools/lib/past-seats.mjs']);
const SKIP = /\.test\.|\/tests\/|testkit|test-kit|-kit\.|fixture|demo|standin/;

/** Line numbers that name a model within two lines of an agent. */
export function pinned(text) {
  const lines = text.split('\n');
  return lines.flatMap((l, i) => (MODEL.test(l) && AGENT.test(
    lines.slice(Math.max(0, i - 2), i + 3).join('\n')) ? [i + 1] : []));
}

const sources = () => execFileSync('git', ['ls-files', 'tools', 'packages',
  'apps', 'engines'], { cwd: ROOT, maxBuffer: 1 << 28 }).toString()
  .split('\n').filter((f) => /\.(mjs|mts|ts|tsx|js)$/.test(f)
    && !SKIP.test(f) && !HISTORY.has(f));

test('no code gives an agent a model outside org/runtime.json', () => {
  const bad = sources().flatMap((f) => pinned(fs.readFileSync(
    path.join(ROOT, f), 'utf8')).map((n) => `${f}:${n}`));
  assert.deepEqual(bad, []);
});

test('planted: a model written beside an agent is found', () => {
  assert.deepEqual(pinned(
    "seat({ agent: 'web-developer',\n  model: 'claude-opus-5-6' })"), [2]);
  assert.deepEqual(pinned("const DRAFT = 'claude-sonnet-5-6';"), []);
});
