// Every agent name written into a call that goes to the model door is on
// the chart: the door refuses any other name when the call runs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const NAME = '[\'"]([a-z][a-z-]*[a-z])[\'"]';
const CALLS = [
  `\\bwithUsage\\(\\s*\\{[^{}]{0,200}?\\brole:\\s*${NAME}`,
  `\\b(?:usageOf|assemble|agentOf)\\(\\s*${NAME}`,
  `\\bmetered\\((?:\\{[^{}]*\\}|[\\w.]+),\\s*${NAME},\\s*${NAME}`,
  `\\bmetered\\(\\s*${NAME},\\s*${NAME}`,
].map((p) => new RegExp(p, 'g'));
// rents a machine and calls no model
const NO_MODEL = new Set(['visitor']);
const CODE = /\.(mjs|mts|ts|js)$/;
const TESTS = /\.test\.|\/tests\//;

export const unknownRoles = (text, onChart) => CALLS.flatMap((p) =>
  [...text.matchAll(p)].map((m) => m[m.length - 1]))
  .filter((n) => !NO_MODEL.has(n) && !onChart(n));

const onChart = (n) => fs.existsSync(
  path.join(ROOT, 'agents', n, 'agent.md'));

const sources = () => execFileSync('git', ['ls-files', 'tools', 'lab',
  'packages', 'engines'], { cwd: ROOT, maxBuffer: 1 << 28 }).toString()
  .split('\n').filter((f) => CODE.test(f) && !TESTS.test(f));

test('every role name passed to the door is on the chart', () => {
  const bad = sources().flatMap((f) => unknownRoles(
    fs.readFileSync(path.join(ROOT, f), 'utf8'), onChart)
    .map((n) => `${f}: ${n}`));
  assert.deepEqual(bad, []);
});

test('planted: a deleted seat name is found in each form of call', () => {
  for (const call of ["withUsage({ job: 1, role: 'ghost-seat' }, f)",
    "usageOf('ghost-seat', root)", "assemble('ghost-seat')",
    "metered(ctx, 'draft', 'ghost-seat', f)",
    "metered('draft', 'ghost-seat', f)"]) {
    assert.deepEqual(unknownRoles(call, onChart), ['ghost-seat'], call);
  }
});
