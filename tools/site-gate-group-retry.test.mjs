// Pages share one gate call, and a line the gate breaks is asked again
// alone: the other pages keep their pass and are not paid for twice.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { gateGroups } from './lib/site-gate-lines.mjs';

const line = (id, ar) => ({ id, ar, en: id });
const holds = (rows) => rows.filter((l) => l.ar === 'سيئ')
  .map((l) => `line ${l.id} lost its point`);

async function run(t, answer) {
  const cacheDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-group-'));
  t.after(() => fs.rmSync(cacheDir, { recursive: true, force: true }));
  const calls = [];
  const pageGate = async (lines) => {
    calls.push(lines.map((l) => l.id));
    return { approved: true, lines: answer(lines, calls.length) };
  };
  const groups = ['home', 'about'].map((key) => ({ key, step: key,
    lines: [line('one', 'أول'), line('two', 'ثان')], check: holds }));
  const out = await gateGroups({ cacheDir, pageGate }, 'pages', groups);
  return { calls, out };
}

test('only the broken line of one page is asked again', async (t) => {
  const { calls, out } = await run(t, (lines, n) => lines.map((l) =>
    (n === 1 && l.id === 'about.two' ? { ...l, ar: 'سيئ' } : l)));
  assert.deepEqual(calls[1], ['about.two']);
  assert.equal(calls.length, 2);
  assert.deepEqual(out.get('about').map((l) => l.ar), ['أول', 'ثان']);
  assert.deepEqual(out.get('home').map((l) => l.id), ['one', 'two']);
});

test('a line broken twice is held and named with its page', async (t) => {
  await assert.rejects(run(t, (lines) => lines.map((l) =>
    (l.id === 'about.two' ? { ...l, ar: 'سيئ' } : l))),
  /line about\.two lost its point/);
});
