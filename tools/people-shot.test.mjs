// What a shot keeps and pays (4zi): views filed as they pass, takes with
// their verdicts and taken up again, an unreadable judge asked again,
// the close look by grid, one casting for pieces made at once, the place
// way and the faceless way, sizes by the table.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import assert from 'node:assert/strict';
import { openRows } from './lib/held-rows.mjs';
import { openGate } from './lib/pre-make.mjs';
import { config, fakeModel } from './lib/gen-loop-testkit.mjs';
import { falDoor, facelessTask, pictureModel, needOf } from
  './lib/people-door.mjs';
import { judgePeople } from './lib/people-judge.mjs';
import { shootJudged, takeFiles } from './lib/people-shoot.mjs';
import { characterOf } from './lib/social-people.mjs';

const PNG = Buffer.from('p');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ps-'));
const who = characterOf({ business: 'Kestrel Bakery', order: 'o1' })
  .character;
const HIM = { ...who, sex: 'man', age: 40, dress: 'smart-modest' };
const yes = async () => ({ believed: true, tells: [] });

function door(dir, log, more = {}) {
  const model = fakeModel({});
  return falDoor({ job: 'INT-people', dir, check: {},
    media: { makeUpload: (_k, label) => ({ label }),
      planFalEndpoint: (endpoint, body) => (log.push({ endpoint, ...body }),
        {}) },
    config: config(false), premake: openGate(), judge: yes,
    look: async () => ({ ok: true, youngest: 'nobody' }),
    small: async () => ({ text: '{"people":true,"under21":false}' }),
    ask: (c) => model({ ...c, segments: [...String(c.carried).matchAll(
      /## segment (\S+)/g)].map((m) => ({ id: m[1] })) }),
    run: async () => ({ ok: true, files: [PNG], cost: 1 }), ...more });
}

test('pieces made at once share one casting', async () => {
  const dir = tmp();
  const log = [];
  const d = door(dir, log);
  const [a, b] = await Promise.all([d.person(HIM), d.person(HIM)]);
  assert.equal(a.id, b.id);
  assert.equal(log.length, 2, 'two views, one make each');
  fs.rmSync(dir, { recursive: true });
});

test('a view that passed is not paid again after a failure', async () => {
  const dir = tmp();
  const log = [];
  let n = 0;
  const failing = door(dir, log, { run: async () => {
    if ((n += 1) > 1) throw new Error('the maker is down');
    return { ok: true, files: [PNG], cost: 1 }; } });
  await assert.rejects(failing.person(HIM), /down/);
  const before = log.length;
  await door(dir, log).person(HIM);
  assert.equal(log.length - before, 1, 'only the second view');
  fs.rmSync(dir, { recursive: true });
});

test('a slide with nobody takes the place way', async () => {
  const dir = tmp();
  const log = [];
  const got = await door(dir, log).edit({ prompt: 'a shop shelf',
    ratio: '4:5',
    piece: 'p1 cover', people: false,
    refs: [{ label: 'cover', bytes: PNG }] });
  assert.ok(got.bytes);
  assert.match(log[0].endpoint, /nano-banana-3/);
  assert.ok(!fs.existsSync(path.join(dir, 'cast')));
  fs.rmSync(dir, { recursive: true });
});

test('casting views keep their size and finals follow the table', () => {
  assert.equal(pictureModel('people', needOf('9:16')), 'muse_image_2');
  assert.equal(pictureModel('people', { width: 2160, height: 1920 }),
    'nano_banana_3');
});

test('a filed take is judged again, not made again', async () => {
  const dir = tmp();
  let made = 0;
  let asked = 0;
  const ports = (judge) => ({ files: takeFiles(dir, 'one'), judge,
    first: async () => (made += 1, { bytes: PNG, prompt: 'p' }) });
  await assert.rejects(shootJudged(ports(async () => {
    throw new Error('the line dropped'); })), /dropped/);
  const got = await shootJudged(ports(async () => {
    if ((asked += 1) < 3) {
      throw Object.assign(new Error('?'), { unreadable: true });
    }
    return { believed: true };
  }));
  assert.equal(made, 1);
  assert.equal(asked, 3);
  assert.equal(got.costUsd, 0);
  fs.rmSync(dir, { recursive: true });
});

const png = () => spawnSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i',
  'testsrc=size=300x450', '-frames:v', '1', '-f', 'image2pipe', '-c:v',
  'png', '-']).stdout;

test('no boxes: asked again, then read in tiles', async () => {
  const steps = [];
  let files = 0;
  await judgePeople({ bytes: png(), models: { find: 'a', judge: 'b' },
    ask: async (c) => { steps.push(c.step); files = c.files.length;
      return { text: c.step === 'locate' ? '{"boxes":[]}'
        : '{"believed":true,"youngest":30}' }; } });
  assert.deepEqual(steps, ['locate', 'locate', 'judge']);
  assert.equal(files, 7, 'the frame and six tiles');
  await assert.rejects(judgePeople({ bytes: PNG, models: {},
    cut: () => [], ask: async () => ({ text: '{"boxes":[]}' }) }),
  /close look could not be made/);
});

test('4k: a released faceless picture is written and judged as such',
  async () => {
  const words = facelessTask('The main person is one adult man aged 40, '
    + 'slim, wearing a soft shirt. He weighs dates.',
  { bible: { dress: 'smart-modest' } });
  assert.doesNotMatch(words, /main person|aged 40/i);
  assert.match(words, /He weighs dates/);
  assert.match(words, /adult's, dressed in their own long-sleeved shirt/);
  const dir = tmp();
  const seen = [];
  const d = door(dir, [], { judge: async (_b, more) => {
    seen.push(more);
    return { believed: /No face was to be shown/.test(more.question ?? '')
      || !!more.question, change: 'x' }; } });
  await d.person(HIM);
  const ask = () => d.edit({ prompt: 'He weighs dates', ratio: '4:5',
      piece: 'p1 cover',
    character: HIM });
  await assert.rejects(ask(), /releases\.json/);
  const [held] = openRows(path.join(dir, 'order.json'));
  fs.writeFileSync(path.join(dir, 'people', 'releases.json'), JSON.stringify(
    [{ talk: held.matter, by: 'A. Person', on: '2026-12-25',
      take: 'faceless' }]));
  const got = await ask();
  assert.equal(got.faceless, true);
  const last = seen.at(-1);
  assert.match(last.question, /No face was to be shown/);
  assert.equal(last.reference, undefined);
  assert.equal(last.age, undefined);
  fs.rmSync(dir, { recursive: true });
});
