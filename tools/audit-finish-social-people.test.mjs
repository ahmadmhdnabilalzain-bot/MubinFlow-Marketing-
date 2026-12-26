// A scene asked with nobody in it is never used while it still shows
// people: nobody judged those people for looking photographed. Stand-ins
// only; nothing is sent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { openGate } from './lib/pre-make.mjs';
import { config, fakeModel } from './lib/gen-loop-testkit.mjs';
import { falDoor } from './lib/social-people.mjs';

const PNG = Uint8Array.from([137, 80, 78, 71, 1]);
const media = { makeUpload: (_k, label) => ({ label }),
  planFalEndpoint: (endpoint) => ({ endpoint }) };

function door(people, log) {
  const model = fakeModel({});
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'af-place-'));
  return falDoor({ job: 'INT-people', dir, media, check: {},
    config: config(false), premake: openGate(),
    small: async () => ({ text: '{"people":false,"under21":false}' }),
    ask: async (c) => (c.step === 'age'
      ? { text: JSON.stringify({ youngest: people ? 30 : 'nobody' }) }
      : model({ ...c, segments: [...String(c.carried).matchAll(
        /## segment (\S+)/g)].map((m) => ({ id: m[1] })) })),
    run: async () => { log.runs += 1;
      return { ok: true, files: [PNG], cost: 1000 }; } });
}
const scene = { prompt: 'a shop shelf', ratio: '4:5', people: false,
  piece: 'p1 cover' };

test('two takes that still show people are no picture', async () => {
  const log = { runs: 0 };
  await assert.rejects(door(true, log).edit(scene), /still shows people/);
  assert.ok(log.runs >= 2);
});

test('a take with nobody in it is the picture', async () => {
  const got = await door(false, { runs: 0 }).edit(scene);
  assert.ok(got.bytes);
});
