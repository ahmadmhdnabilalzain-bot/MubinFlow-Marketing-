// FIX-GREEN-2 (LEDGER 4ty): a people frame is made through the
// five-step loop, never by a bare fal call. The seat and the network
// are replaced; the pre-make gate is asked first.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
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
const small = async (c) => ({ text: c.step === 'read'
  ? '{"people":true,"under21":false}'
  : '{"who":"the baker","sex":"man","age":38,"dress":"apron"}' });

function door(held, log) {
  const model = fakeModel({}, log.asked);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pl-'));
  return falDoor({ job: 'INT-people', dir,
    media, check: {}, config: config(held), premake: openGate(), small,
    judge: async () => ({ believed: true, tells: [] }),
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
      scenes: SCENES, pieces: ['p1', 'p2'], ...door(false, log) });
    assert.equal(set.ok, true);
    assert.deepEqual(set.frames.map((f) => f.standIn), [false, false]);
    // the person's two views first, then the two scenes from them
    // the sheet is drafted and reviewed; the made picture is judged
    const one = ['draft', 'review', 'adjust', 'confirm', 'review'];
    assert.deepEqual(log.asked.map((a) => a.step), [...one, ...one, ...one,
      ...one]);
    assert.equal(log.runs, 4, 'one paid make each');
  });

test('planted: while the review is held no frame is final', async () => {
  const log = { asked: [], runs: 0 };
  const c = characterOf({ business: 'Kestrel Bakery', order: 'o1' });
  const set = await makePeopleSet({ character: c.character,
    scenes: SCENES, pieces: ['p1', 'p2'], ...door(true, log) });
  assert.deepEqual(set.frames.map((f) => f.standIn), [true, true]);
  assert.match(set.frames[0].why, /review held/);
});
