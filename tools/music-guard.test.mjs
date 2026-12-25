// Generated music is refused in the film finish until the setting that
// says the music plan covers client work is on; off by default.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { laidScore, musicDoor } from './lib/social-genfilm-finish.mjs';
import { genFilmPorts } from './lib/social-genfilm-ports.mjs';
import { finishPorts } from './lib/social-genfilm-finish-ports.mjs';

/** A scratch order folder: the people talks are kept in it. */
const orderDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'order-'));
const film = { score: { prompt: 'Calm oud' } };
const run = async (o) => {
  let calls = 0;
  const d = { music: musicDoor({ ...o, music: async () => {
    calls += 1;
    throw new Error('the door was reached');
  } }), mix: async () => {} };
  const got = await laidScore({ film, out: 'f.mp4', seconds: 5, d });
  return { got, calls };
};

test('a run with a score is refused, and nothing is bought', async () => {
  for (const o of [{}, { musicPlanInPlace: 'yes' }]) {
    const { got, calls } = await run(o);
    assert.equal(got.verdict, 'not run');
    assert.match(got.reason, /generated music is refused/);
    assert.equal(got.costUsd, undefined);
    assert.equal(calls, 0);
  }
});

test('the door opens once the plan is set as in place', async () => {
  assert.equal((await run({ musicPlanInPlace: true })).calls, 1);
});

test('the live ports hand the setting to the finish', async () => {
  // no key, so an open door stops at the key check and buys nothing
  const held = process.env.ELEVENLABS_API_KEY;
  delete process.env.ELEVENLABS_API_KEY;
  try {
    for (const [musicPlanInPlace, why] of [[true, /no ElevenLabs key/],
      [false, /generated music is refused/]]) {
      const d = await genFilmPorts({ job: 'music-guard', brief: {},
        musicPlanInPlace, dir: orderDir() });
      const got = await laidScore({ film, out: 'f.mp4', seconds: 5,
        d: { music: d.music, mix: async () => {} } });
      assert.match(got.reason, why);
    }
  } finally {
    if (held !== undefined) process.env.ELEVENLABS_API_KEY = held;
  }
});
test('the live finish ports keep the door shut until the plan is on',
  async () => {
    for (const [on, want] of [[undefined, 0], [true, 1]]) {
      let calls = 0;
      const d = await finishPorts({ musicPlanInPlace: on,
        music: async () => {
          calls += 1;
          throw new Error('the door was reached');
        } });
      await laidScore({ film, out: 'f.mp4', seconds: 5, d });
      assert.equal(calls, want);
    }
  });

test('a client who wants no music gets none, plan in place or not',
  async () => {
    for (const said of ['No music please', 'We want the reels without '
      + 'any music', 'بدون موسيقى من فضلكم']) {
      const { got, calls } = await run({ musicPlanInPlace: true,
        brief: { business: 'K', notes: [said] } });
      assert.equal(calls, 0, said);
      assert.match(JSON.stringify(got), /asked for no music/, said);
    }
  });

test('a client who asked for music still reaches the door', async () => {
  const { calls } = await run({ musicPlanInPlace: true,
    brief: { business: 'K', notes: ['Calm music, no voice-over'] } });
  assert.equal(calls, 1);
});
