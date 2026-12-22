// A good repair is taken (paid run, 22 December): the home sections were
// repaired well twice and thrown away, because the check named a field
// the answer does not have.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { homeDraft } from './lib/site-home.mjs';
import { seatRepaired } from './lib/site-seat.mjs';
import { FACTS } from './lib/site-testkit.mjs';

const dir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'repair-'));
const names = ['MubinFlow - One', 'MubinFlow - Two'];
const F = { ...FACTS, pages: ['Home'], products: names.map((name) =>
  ({ name, about: 'One product.' })) };
const FIRST = { heading: 'MubinFlow builds systems', text: 'We build.',
  closing: 'Come onto MubinFlow', products: names.map((product) =>
    ({ product, line: 'One clear line.' })) };
const FIXED = { heading: 'We build systems', closing: 'Talk to us' };

test('the home sections take a repair by the answer\'s own keys',
  async () => {
    const seen = [];
    const seat = async ({ step, task }) => {
      seen.push([step, task]);
      if (step === 'home-en') return JSON.stringify(FIRST);
      if (step === 'home-en-repair-1') return JSON.stringify(FIXED);
      const ids = [...new Set([...task.matchAll(/"id":\s*"([^"]+)"/g)]
        .map((m) => m[1]))];
      return JSON.stringify({ lines: ids.map((id) =>
        ({ id, ar: 'نبني أنظمة لأعمالكم' })) });
    };
    const out = await homeDraft({ cacheDir: dir(), seat }, F);
    assert.ok(out);
    const steps = seen.map(([s]) => s);
    assert.ok(steps.includes('home-en-repair-1'));
    assert.ok(!steps.includes('home-en-repair-2'));
    assert.match(seen[1][1], /ONLY these fields, repaired: heading, closing/);
  });

test('a check that names no key of the answer is told at once', async () => {
  const seat = async ({ step }) => JSON.stringify(step === 's'
    ? { text: 'a' } : { all: { text: 'b' } });
  await assert.rejects(seatRepaired({ cacheDir: dir(), seat },
    { role: 'copywriter', step: 's', system: 'x', task: 't' },
    () => [{ field: 'all', fault: 'wrong' }]),
  /the check names "all", which is no key of the answer/);
});
