// A ruled repair of a whole site: the planning of the system and of each
// page, with its own review, is given every refused page and a picture of
// the first; nobody else is.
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
      refusedShots: async (url) => [{ name: 'home.png',
        bytes: Buffer.from(`SHOT ${url}`) }] });
    const ctx = { step: 'website-build', order, file,
      jobNumber: 'INT-refused', guidelines: guidelinesOf(premake()) };
    const first = await make(ctx);
    assert.ok(first.records, first.message);
    const build = path.join(path.dirname(file), 'build');
    const old = fs.readFileSync(path.join(build, 'index.html'), 'utf8');
    calls.length = 0;
    const was = path.join(dir, 'was');
    fs.cpSync(build, was, { recursive: true });
    await make({ ...ctx, refused: was, differences: 'Cut the hero.' });
    const planned = calls.filter((c) => c.task.includes('[DATA the refused'));
    assert.ok(planned.length, 'no seat was given the refused page');
    // exactly who may see the refused site: the planning of the system and
    // of each page, its draft and the review of that same plan, which is
    // judged against the same task. No other call sees a word or a picture
    const saw = (c) => c.task.includes('[DATA the refused')
      || (c.files ?? []).some((f) => String(f.bytes).startsWith('SHOT '));
    for (const c of calls.filter(saw)) {
      assert.match(String(c.unit), /^(system|page-[a-z-]+)$/);
      assert.ok(['draft', 'review'].includes(c.step), c.step);
    }
    assert.ok(calls.some((c) => saw(c) && (c.files ?? []).length),
      'no picture of the refused page');
    const whole = planned.map((c) => c.task).join('\n');
    const pages = fs.readdirSync(build, { recursive: true })
      .filter((n) => String(n).endsWith('.html')
        && !/(^|\/)(index|404)\.html$/.test(String(n)));
    for (const p of pages) assert.ok(whole.includes(`--- ${p} ---`), p);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
