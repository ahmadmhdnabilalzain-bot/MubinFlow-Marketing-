// The film's voice door: the voice seat picks through generate() from the
// allowed rows. Stand-in list and seat: nothing is sent or paid.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { genFilmPorts } from './lib/social-genfilm-ports.mjs';
import { config, fakeModel } from './lib/gen-loop-testkit.mjs';

/** A scratch order folder: the people talks are kept in it. */
const orderDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'order-'));
const film = { speaker: { voice: { language: 'ar' } } };
const list = { cast: [{ role: 'baker', lead: true, age: 'young',
  gender: 'female', accent: 'gulf' }] };
const row = (over) => ({ voice_id: 'made-up-1', name: 'Test Voice',
  category: 'professional', language: 'ar', age: 'young',
  gender: 'female', accent: 'gulf', ...over });

test('the voice seat casts from the allowed rows with a reason', async () => {
  const calls = [];
  const seat = fakeModel({ draft: () => '{"voice_id": "made-up-1", '
    + '"reason": "young Gulf woman"}',
  review: (c) => JSON.stringify({ adjustments: [], checked:
    [...String(c.carried ?? '').matchAll(/## segment (\S+)/g)]
      .map((m) => ({ segment: m[1], reason: 'read' })) }) }, calls);
  const d = await genFilmPorts({ job: 'voice-cast', brief: {},
    config: config(false), ask: seat, dir: orderDir(),
    account: async () => ({ tier: 'creator' }),
    voiceList: async () => ({ voices:
      [row({ voice_id: 'old', category: 'premade' }), row()] }) });
  const got = await d.castVoice({ film, list });
  assert.equal(got.voiceId, 'made-up-1');
  assert.equal(got.reason, 'young Gulf woman');
  assert.ok(calls[0].task.includes('made-up-1'));
  assert.ok(!calls[0].task.includes('"old"'), 'a premade voice is not shown');
});
