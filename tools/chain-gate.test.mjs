// Across both (LEDGER 5cm): our own social order runs on stand-ins and its
// picture step goes through the real gateway. With the filed chain the call
// is sent; with one link removed it is refused. Nothing is spent.
import './lib/own-site-fixture.mjs';
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { chainFile } from './lib/piece-chain.mjs';
import { openGate } from './lib/pre-make.mjs';
import { withFiledChain } from './lib/social-takes.mjs';
import { standIns } from './lib/social-rehearsal-standins.mjs';
import { actionContext } from './lib/actions.mjs';
import { gatedFetch, withUsage } from './lib/usage.mjs';
const { rehearse } = await import('./lib/social-rehearsal.mjs');

// the pause and the audit are open in code; the chain is still asked
const premake = { ...openGate(), needChain: true };
const UPSCALE = 'https://queue.fal.run/fal-ai/topaz/upscale/image';

async function atGate(d) {
  let sent = 0;
  const real = globalThis.fetch;
  globalThis.fetch = async () => { sent += 1; return new Response('{}'); };
  try {
    await withUsage({ job: d.job, dir: d.dir, step: 'picture', premake },
      () => gatedFetch(UPSCALE, { method: 'POST', body: '{}' }));
    return { sent };
  } catch (e) { return { sent, why: e.message }; }
  finally { globalThis.fetch = real; }
}

test('a true chain reaches the picture gate; a broken one does not',
  { timeout: 280_000 }, async () => {
    const fakes = standIns();
    const draw = fakes.pictures;
    const seen = [];
    fakes.pictures = async (d) => {
      const file = chainFile(d.dir, actionContext().pieceId);
      const good = await atGate(d);
      const kept = fs.readFileSync(file, 'utf8');
      const cut = JSON.parse(kept);
      delete cut.scenario;
      fs.writeFileSync(file, JSON.stringify(cut));
      const broken = await atGate(d);
      fs.writeFileSync(file, kept);
      seen.push({ good, broken,
        about: withFiledChain(d.prompt, d.dir) });
      return draw(d);
    };
    const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-'));
    await rehearse(() => {}, fakes, folder);
    assert.ok(seen.length, 'the order made no picture');
    for (const { good, broken, about } of seen) {
      assert.equal(good.sent, 1, good.why);
      assert.equal(broken.sent, 0);
      assert.match(broken.why, /the piece has no scenario/);
      // what the director, writer and judge are handed: the whole chain
      assert.match(about, /STRATEGY[\s\S]*PLAN[\s\S]*SCENARIO/);
      assert.equal(about.match(/SCENARIO\n/g).length, 1);
    }
  });
