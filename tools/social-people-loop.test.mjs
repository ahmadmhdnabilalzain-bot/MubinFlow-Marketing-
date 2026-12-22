// FIX-GREEN-2 (LEDGER 4ty): a people frame is made through the
// five-step loop, never by a bare fal call. The seat and the network
// are replaced; the pre-make gate is asked first.
import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { openGate } from './lib/pre-make.mjs';
import { config, fakeModel } from './lib/gen-loop-testkit.mjs';
import { characterOf, falDoor, makePeopleSet } from
  './lib/social-people.mjs';

const SCENES = ['Baker lifts a tray of loaves in a bright Dubai shop',
  'Same baker smiles at the counter beside the pastries'];
const media = { makeUpload: (_k, label) => ({ label }),
  planFalEndpoint: (endpoint) => ({ endpoint }) };
const PNG = Uint8Array.from([137, 80, 78, 71, 1]);

function door(held, log) {
  const model = fakeModel({}, log.asked);
  return falDoor({ job: 'INT-people', dir: process.env.TMPDIR ?? '/tmp',
    media, check: {}, config: config(held), premake: openGate(),
    ask: (c) => model({ ...c, segments: [...String(c.carried).matchAll(
      /## segment (\S+)/g)].map((m) => ({ id: m[1] })) }),
    run: async () => { log.runs += 1; return { ok: true, files: [PNG],
      cost: 40000 }; } });
}

test('each frame runs draft, review, adjust around the render',
  async () => {
    const log = { asked: [], runs: 0 };
    const c = characterOf({ business: 'Kestrel Bakery', order: 'o1' });
    const set = await makePeopleSet({ character: c.character,
      scenes: SCENES, ...door(false, log) });
    assert.equal(set.ok, true);
    assert.deepEqual(set.frames.map((f) => f.standIn), [false, false]);
    assert.deepEqual(log.asked.map((a) => a.step), ['draft', 'review',
      'adjust', 'draft', 'review', 'adjust']);
    assert.equal(log.runs, 4, 'a draft and a final render per frame');
  });

test('planted: while the review is held no frame is final', async () => {
  const log = { asked: [], runs: 0 };
  const c = characterOf({ business: 'Kestrel Bakery', order: 'o1' });
  const set = await makePeopleSet({ character: c.character,
    scenes: SCENES, ...door(true, log) });
  assert.deepEqual(set.frames.map((f) => f.standIn), [true, true]);
  assert.match(set.frames[0].why, /review held/);
});

test('an order without a cap gets none from the people door', () => {
  const src = fs.readFileSync(new URL('./lib/social-people.mjs',
    import.meta.url), 'utf8');
  assert.doesNotMatch(src, /capUsd \?\? /);
  assert.match(src, /if \(d\.capUsd !== undefined\) u\.setCap/);
});
