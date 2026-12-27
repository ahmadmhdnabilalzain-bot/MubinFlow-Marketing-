// A ruled repair of a whole site: the seats that plan it are given every
// refused page and a picture of the first, never the reviewer.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { standInOrder } from './lib/site-build-standin.mjs';
import { standInAsk } from './lib/site-build-fixture.mjs';
import { config, stepAsk } from './lib/gen-loop-testkit.mjs';
import { guidelinesOf } from './lib/plan-guidelines.mjs';
import { openGate, config as premake } from './lib/pre-make.mjs';
import { buildMaker } from './lib/website-build-maker.mjs';

test('the planning seats of a ruled site repair get the refused pages and '
  + 'a picture', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'site-refused-'));
  try {
    const { file, order, deps } = standInOrder(dir);
    const calls = [];
    const answer = standInAsk();
    const seats = stepAsk(async (c) => answer({ unit: c.unit }));
    const make = buildMaker({ ...deps, live: true, loop: config(false),
      harden: false, qa: async () => [], premake: openGate(),
      ask: (c) => { calls.push(c); return seats(c); },
      refusedLook: async (page) => [{ name: 'refused.png',
        bytes: Buffer.from(`SHOT ${page}`) }] });
    const ctx = { step: 'website-build', order, file,
      jobNumber: 'INT-refused', guidelines: guidelinesOf(premake()) };
    const first = await make(ctx);
    assert.ok(first.records, first.message);
    const build = path.join(path.dirname(file), 'build');
    const old = fs.readFileSync(path.join(build, 'index.html'), 'utf8');
    calls.length = 0;
    await make({ ...ctx, refused: true, differences: 'Cut the hero.' });
    const given = (c) => (c.files ?? []).map((f) => String(f.bytes));
    const planned = calls.filter((c) => given(c).includes(old));
    assert.ok(planned.length, 'no seat was given the refused page');
    assert.ok(planned.every((c) => c.step === 'draft'));
    assert.ok(given(planned[0]).some((t) => t.startsWith('SHOT ')),
      'no picture of the refused page');
    const names = planned[0].files.map((f) => f.name);
    const pages = fs.readdirSync(build, { recursive: true })
      .filter((n) => String(n).endsWith('.html'));
    for (const p of pages) assert.ok(names.includes(`refused/${p}`), p);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
