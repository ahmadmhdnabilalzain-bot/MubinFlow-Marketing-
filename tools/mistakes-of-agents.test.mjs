// LEDGER 4pt: every agent mistake is fixed in code and proven by a
// test. The register is org/mistakes-of-agents.json; an entry with no fix,
// no test, a test file that is not there or does not name it fails.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { mistakeProblems } from './lib/mistakes-of-agents.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const list = JSON.parse(fs.readFileSync(path.join(root, 'org',
  'mistakes-of-agents.json'), 'utf8'));
const first = () => structuredClone(list.mistakes
  .find((m) => m.kind === undefined));
const with1 = (m) => ({ mistakes: [m] });

test('4pt: the register is sound and holds the seen mistakes', () => {
  assert.deepEqual(mistakeProblems(list, root), []);
  const ids = list.mistakes.map((m) => m.id);
  for (const id of ['am-1', 'am-2', 'am-3']) assert.ok(ids.includes(id));
});

test('planted fault: an entry with no fix fails', () => {
  const m = first(); delete m.fix;
  assert.match(mistakeProblems(with1(m), root).join(), /no fix/);
  m.fix = [];
  assert.match(mistakeProblems(with1(m), root).join(), /no fix/);
});

test('planted fault: a fix file that is not there fails', () => {
  const m = first(); m.fix = ['packages/none/missing.ts'];
  assert.match(mistakeProblems(with1(m), root).join(), /does not exist/);
});

test('planted fault: an entry with no test fails', () => {
  const m = first(); delete m.test;
  assert.match(mistakeProblems(with1(m), root).join(), /no test/);
});

test('planted fault: a test file that does not exist fails', () => {
  const m = first(); m.test.file = 'tools/none.test.mjs';
  assert.match(mistakeProblems(with1(m), root).join(),
    /test file .* does not exist/);
});

test('planted fault: a test file that does not mention the id fails', () => {
  const m = first(); m.id = 'am-999';
  assert.match(mistakeProblems(with1(m), root).join(),
    /does not mention am-999/);
});

test('planted fault: a test name not in the file fails', () => {
  const m = first(); m.test.name = 'a test that is not written';
  assert.match(mistakeProblems(with1(m), root).join(), /no test line/);
});

test('a client-correction needs a why and no fix', () => {
  const m = structuredClone(list.mistakes
    .find((x) => x.kind === 'client-correction'));
  assert.deepEqual(mistakeProblems(with1(m), root), []);
  delete m.why;
  assert.match(mistakeProblems(with1(m), root).join(), /needs a why/);
});

test('an unknown kind and a repeated id fail', () => {
  const m = first(); m.kind = 'other';
  assert.match(mistakeProblems(with1(m), root).join(), /unknown kind/);
  const a = first();
  assert.match(mistakeProblems({ mistakes: [a, a] }, root).join(),
    /used twice/);
});

test('planted fault: an agent that does not exist fails', () => {
  const m = first(); m.agent = 'lead, web-designer';
  assert.match(mistakeProblems(with1(m), root).join(),
    /no agent called web-designer/);
});

test('planted fault: a fix file listed twice fails', () => {
  const m = first(); m.fix = [m.fix[0], m.fix[0]];
  assert.match(mistakeProblems(with1(m), root).join(), /listed twice/);
});
