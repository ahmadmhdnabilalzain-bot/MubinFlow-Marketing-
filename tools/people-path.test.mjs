// The main path and the slides with people set, network stubbed: the
// model by the table, the cast by its fields, no prompt sent unread, and
// a slide with nobody never sent to the people edit.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { openGate } from './lib/pre-make.mjs';
import { config, fakeModel } from './lib/gen-loop-testkit.mjs';
import { makePicture } from './lib/social-pictures.mjs';
import { sceneSet } from './lib/social-scenes.mjs';
import { falDoor } from './lib/people-door.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'pt-'));
const PNG = Buffer.from('p');
const seats = (log) => {
  const model = fakeModel({});
  return { check: {}, config: config(false), premake: openGate(),
    judge: async () => ({ believed: true, tells: [] }),
    media: { makeUpload: (_k, label) => ({ label }),
      planFalEndpoint: (endpoint, body) => (log.push({ endpoint, ...body }),
        {}) },
    small: async () => ({ text: '{"people":true,"under21":false}' }),
    ask: (c) => model({ ...c, segments: [...String(c.carried).matchAll(
      /## segment (\S+)/g)].map((m) => ({ id: m[1] })) }),
    run: async () => ({ ok: true, files: [PNG], cost: 1 }) };
};
const who = (sex, dress) => ({ id: 'char-1', who: 'owner', sex, age: 40,
  dress, sheet: 'One adult, in their thirties, slim, wearing a shirt.' });

test('the main path with people: the table, the sheet and dress', async () => {
  const dir = tmp();
  const log = [];
  const shot = (character) => makePicture({ prompt: 'At the counter',
    people: true, job: 'INT-path', dir, character, piece: 'p1 cover',
    ...seats(log) });
  const him = await shot(who('man', 'smart-modest'));
  assert.equal(him.ok, true, him.why);
  assert.match(log.at(-1).endpoint, /muse-image-2/);
  const her = await shot(who('woman', 'headscarf'));
  assert.equal(her.ok, true, her.why);
  const cast = fs.readdirSync(path.join(dir, 'cast')).filter((f) =>
    f.startsWith('char-1')).sort();
  assert.deepEqual(cast, ['char-1-man-40-smart-modest',
    'char-1-woman-40-headscarf']);
  fs.rmSync(dir, { recursive: true });
});

test('a prompt the reading refuses is never sent to a model', async () => {
  const dir = tmp();
  const log = [];
  let sent = 0;
  const door = falDoor({ job: 'INT-path', dir, ...seats(log),
    read: async () => ({ people: true, under21: true, why: 'the reading' }),
    run: async () => (sent += 1, { ok: true, files: [PNG], cost: 1 }) });
  await assert.rejects(door.edit({ prompt: 'a counter', ratio: '4:5',
      piece: 'p1 cover',
    people: false }), (e) => e.underAge);
  assert.equal(sent, 0);
  fs.rmSync(dir, { recursive: true });
});

test('casting views keep their own size under a huge final', async () => {
  const dir = tmp();
  const log = [];
  const door = falDoor({ job: 'INT-path', dir, ...seats(log),
    need: { width: 3000, height: 4000 } });
  await door.person(who('man', 'smart-modest'));
  assert.ok(log.length && log.every((l) => l.resolution !== '4K'));
  fs.rmSync(dir, { recursive: true });
});

test('slides: nobody goes the place way, each person is theirs', async () => {
  const sent = [];
  const slides = [{ picture: 'A shop shelf of jars' },
    { picture: 'She wraps a tin', people: { sex: 'woman' } }];
  const w = { picture: 'He weighs saffron', design: { slides,
    people: { dress: 'smart-modest', sex: 'man', age: 45 } } };
  const out = await sceneSet({ w, cover: PNG, who: { business: 'Kestrel',
    order: 'o' }, keep: (_n, _k, make) => make(),
  edit: async (a) => (sent.push(a), { bytes: PNG }),
  doors: { read: async (s) => ({ people: !/shelf/.test(s),
    under21: false }),
  cast: async (c, { fields }) => ({ ...c, ...fields, cast: true,
    id: `${c.id}-${fields.sex}` }) } });
  assert.equal(Object.keys(out).length, 2);
  const [shelf, her] = ['shelf', 'wraps'].map((k) => sent.find((a) =>
    a.scene.includes(k)));
  assert.equal(shelf.people, false);
  assert.equal(shelf.character, null);
  assert.equal(her.character.sex, 'woman');
  assert.match(her.prompt, /nobody in it appears here/);
});
