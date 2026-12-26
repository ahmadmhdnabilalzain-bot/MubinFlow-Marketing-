// LEDGER 4zi: a people picture is a photographer's brief, made from the
// person's sheet, 2K when final, judged by crops, and shown only when it
// reads as photographed. No model is called.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import assert from 'node:assert/strict';
import { BRIEF, kindOfPicture, unbanned, writeTask } from
  './lib/people-brief.mjs';
import { cropsOf, judgePeople } from './lib/people-judge.mjs';
import { keepTake, shootJudged } from './lib/people-shoot.mjs';
import { characterOf, makePeopleSet, peoplePrompt, sceneFaults } from
  './lib/social-people.mjs';
import { openGate } from './lib/pre-make.mjs';
import { config, fakeModel } from './lib/gen-loop-testkit.mjs';
import { falDoor } from './lib/people-door.mjs';
import { CAP_FILE } from './lib/usage.mjs';
import { enlarge, pictureFor } from './lib/people-size.mjs';
import { adultsOnly, agesIn, castAge } from './lib/people-age.mjs';
import { craftMap } from './lib/craft-handover.mjs';
import { MODELS, pictureModel } from './lib/people-door.mjs';
import { acceptView, bibleOf, bibleText, personOnFile } from
  './lib/people-cast.mjs';

const who = { ...characterOf({ business: 'Kestrel Bakery', order: 'o1' })
  .character, sex: 'woman', age: 38, dress: 'headscarf' };
const small = async () => ({ text: '{"people":true,"under21":false}' });

test('the words are a photographer\'s, the safety rules stay', () => {
  const p = peoplePrompt({ character: who, scene: 'A baker lifts a tray' });
  assert.doesNotMatch(p.prompt, /AI character/i);
  assert.match(p.prompt, /invented adult, nobody known, dressed modestly/);
  assert.match(sceneFaults('a child at the desk').join(), /adults only/);
  assert.match(sceneFaults('she looks like a famous actress').join(),
    /real person/);
  assert.match(BRIEF, /light source/);
  assert.match(writeTask('A desk'), /well-shot film/);
  assert.match(writeTask('A desk'), /the age must/);
  assert.equal(kindOfPicture('talking to the camera'), 'phone');
});

test('each maker is written in its own dialect', () => {
  assert.match(writeTask('A desk', 'A desk', 'muse_image_2'),
    /do not list skin details/);
  assert.doesNotMatch(writeTask('A desk', 'A desk', 'nano_banana_3'),
    /For this model/);
});

test('gloss words never reach the maker', () => {
  assert.equal(unbanned('A stunning, flawless 8K face.').trim(), 'A, face.');
});

test('every frame follows an accepted person, never a scene', async () => {
  const refs = [];
  const set = await makePeopleSet({ character: who, scenes: ['a desk',
    'a counter'], make: async () => assert.fail('no frame without sheet'),
  person: async () => ({ refs: [{ bytes: Buffer.from('face') }] }),
  edit: async (a) => { refs.push(a.refs.length);
    return { bytes: Buffer.from('frame') }; } });
  assert.deepEqual(refs, [0, 0]);
  assert.equal(set.frames.length, 2);
});

const takes = (verdicts) => {
  const turns = [];
  const make = (turn) => async () => (turns.push(turn),
    { bytes: Buffer.from(turn), costUsd: 1 });
  return { turns, ports: { first: make('first'), change: make('change'),
    fresh: make('fresh'), faceless: make('faceless'),
    judge: async () => ({ believed: verdicts.shift(), change: 'pores' }) } };
};

test('4k: a no is changed once, and no take past two is bought by itself',
  async () => {
    const t = takes([false, false, true]);
    await assert.rejects(shootJudged(t.ports), /no take reads/);
    assert.deepEqual(t.turns, ['first', 'change']);
  });

test('what still looks made is never handed back', async () => {
  const t = takes([false, false, false, false, false]);
  await assert.rejects(shootJudged(t.ports), /no take reads/);
});

test('the judge sees crops at full size and the tells', async () => {
  const png = spawnSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i',
    'testsrc=size=400x500', '-frames:v', '1', '-f', 'image2pipe', '-c:v',
    'png', '-']).stdout;
  const box = { what: 'face', x: 0.1, y: 0.1, w: 0.2, h: 0.2 };
  assert.equal(cropsOf(png, [box]).length, 1);
  const seen = [];
  const v = await judgePeople({ bytes: png, models: { find: 'a',
    judge: 'b' }, ask: async (c) => { seen.push(c);
    return { text: c.step === 'locate' ? JSON.stringify({ boxes: [box] })
      : '{"youngest":30,"believed":false,'
        + '"tells":[{"where":"face","tell":"waxy"}]}' }; } });
  assert.equal(seen[1].files.length, 2);
  assert.match(seen[1].task, /CRAFT picture-judge/);
  assert.equal(v.change, 'face: waxy');
});

const PNG = Buffer.from('p');
function testDoor(dir, sizes, verdict = true) {
  const model = fakeModel({});
  return falDoor({ job: 'INT-people', dir, check: {},
    model: 'nano_banana_3', small,
    media: { makeUpload: (_k, label) => ({ label }),
      planFalEndpoint: (_e, body) => (sizes.push(body.resolution), {}) },
    config: config(false), premake: openGate(),
    judge: async () => ({ believed: verdict, tells: [], change: 'x' }),
    ask: (c) => model({ ...c, segments: [...String(c.carried).matchAll(
      /## segment (\S+)/g)].map((m) => ({ id: m[1] })) }),
    run: async () => ({ ok: true, files: [PNG], cost: 1 }) });
}

test('a scene of a person with nobody accepted on file is refused',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pp-'));
    const sizes = [];
    const door = testDoor(dir, sizes);
    await assert.rejects(door.make({ prompt: 'a desk', ratio: '4:5',
      piece: 'p1 cover' }), /no cast id was given/);
    await assert.rejects(door.edit({ prompt: 'a desk', ratio: '4:5',
        piece: 'p1 cover',
      refs: [], character: 'char-none' }), /no accepted person on file/);
    assert.deepEqual(sizes, [], 'nothing was rendered');
    await assert.rejects(testDoor(dir, sizes, false).person(who),
      /was not accepted/);
    assert.equal(fs.readdirSync(path.join(dir, 'cast')).filter((f) =>
      !f.endsWith('.json')).length, 0);
    fs.rmSync(dir, { recursive: true });
  });

test('the cast age is judged on the reference views', () => {
  const bible = bibleOf({ ...who, age: 42 });
  assert.equal(bible.age, 42);
  assert.match(bibleText(bible), /aged 42, who reads as that age/);
  assert.match(acceptView(bible), /meant to be 42/);
});

test('the age is a field, never a number in the prose', () => {
  assert.equal(castAge({ age: 44 }, 'a man of 30 policies'), 44);
  assert.equal(castAge({}, 'she keeps a list of 12 policies, desk 30'), null);
  assert.equal(agesIn('a woman of 41, seated')[0], 41);
  assert.equal(agesIn('aged 52; a man 33 years old')[0], 52);
  assert.equal(agesIn('in his late thirties')[0], 38);
});

test('under age is refused in words or numbers, before any call',
  async () => {
    for (const s of ['a child at a desk', 'two teenagers', 'a 15-year-old',
      'a boy aged 9', 'a man of 19, smiling', 'in her early teens']) {
      assert.throws(() => adultsOnly(s), /adults only/, s);
    }
    for (const age of [17, 20, 30.5, '40']) {
      assert.throws(() => castAge({ age }), /refused/, String(age));
    }
    assert.match(acceptView({ age: 30 }), /could read as under 18/);
    const sizes = [];
    const door = testDoor(fs.mkdtempSync(path.join(os.tmpdir(), 'pp-')),
      sizes);
    await assert.rejects(door.person({ ...who, age: 17 }), /refused/);
    await assert.rejects(door.person(who, 'a teenager'), /adults only/);
    await assert.rejects(door.make({ prompt: 'a child', ratio: '4:5',
        piece: 'p1 cover',
      character: 'x' }), /adults only/);
    assert.deepEqual(sizes, []);
  });

// turned (24 December): no small draft is bought, only the 2K make
test('cast, views, file, scene: one 2K make each, kept',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pp-'));
    const sizes = [];
    const door = testDoor(dir, sizes);
    const person = await door.person(who, 'a woman at a desk');
    const make = () => door.make({ prompt: 'a desk', ratio: '4:5',
        piece: 'p1 cover',
      character: person.id });
    assert.equal(person.bible.who, 'woman');
    assert.deepEqual(person.refs.map((r) => r.label), ['person-face',
      'person-full']);
    const renders = sizes.length;
    await door.person(who);
    assert.equal(sizes.length, renders, 'the person on file is reused');
    const got = await make();
    assert.deepEqual(sizes.slice(renders), ['2K']);
    const kept = JSON.parse(fs.readFileSync(path.join(dir, 'people',
      `${got.record.id}.json`)));
    assert.equal(kept.size, '2K');
    assert.equal(kept.model, 'nano_banana_3');
    assert.ok(kept.prompt && kept.verdict.believed);
    fs.rmSync(dir, { recursive: true });
  });

test('the model follows the kind of picture, from one table', () => {
  const rows = craftMap().pictureModels;
  for (const [kind, row] of Object.entries(rows)) {
    assert.ok(MODELS[row.model], `${kind}: not an allowed picture model`);
    assert.ok(row.reason.length > 8, `${kind}: no reason`);
  }
  assert.equal(pictureModel('people'), 'muse_image_2');
  assert.equal(pictureModel('layers'), 'nano_banana_3');
});

test('the scene judge is told the cast age and the relation asked',
  async () => {
    let task = '';
      const ask = async (c) => (c.step === 'locate' ? { text: '{"boxes":[]}' }
      : (task = c.task, { text: '{"believed":true,"youngest":42}' }));
    await judgePeople({ bytes: PNG, ask, models: { find: 'a', judge: 'b' },
      cut: () => [{ name: 'c.jpg', bytes: PNG }], age: 42,
      scene: 'two colleagues at a counter' });
    assert.match(task, /cast as 42 \(the cast sheet\)/);
    assert.match(task, /colleagues at a counter.*relation between the people/s);
    assert.match(BRIEF, /how far apart[\s\S]*never loose blank paper/);
  });

test('the final\'s size picks the model, at both sides of the line', () => {
  const at = (width, height) => pictureModel('people', { width, height });
  assert.equal(at(1080, 1920), 'muse_image_2');
  assert.equal(at(2000, 1200), 'muse_image_2');
  assert.equal(at(2001, 1200), 'nano_banana_3');
  assert.equal(at(2560, 1440), 'nano_banana_3');
  const size = (width, height) => pictureFor('people', { width, height });
  assert.equal(size(2560, 1440).size, '2K');
  assert.equal(size(3840, 2160).size, '4K');
  assert.equal(size(3840, 2160).enlarge, null);
  assert.deepEqual(size(7016, 4961).enlarge,
    { width: 7016, height: 4961 });
});

test('past the largest native size nothing is refused: enlarged, on record',
  () => {
    const big = enlarge(spawnSync('ffmpeg', ['-v', 'error', '-f', 'lavfi',
      '-i', 'color=s=40x20', '-frames:v', '1', '-c:v', 'png', '-f',
      'image2pipe', '-']).stdout, { width: 100, height: 50 });
    assert.deepEqual([big.readUInt32BE(16), big.readUInt32BE(20)],
      [100, 50]);
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pp-'));
    const kept = keepTake(dir, { bytes: big, prompt: 'p', model: 'm',
      size: '4K', enlarged: { width: 100, height: 50, from: '4K' } }, {},
    'one');
    assert.equal(kept.enlarged.from, '4K');
    fs.rmSync(dir, { recursive: true });
  });

test('an order without a cap gets none from the people door', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pp-'));
  const door = testDoor(dir, []);
  const { id } = await door.person(who);
  await door.make({ prompt: 'a desk', ratio: '4:5',
      piece: 'p1 cover', character: id });
  assert.equal(fs.existsSync(path.join(dir, CAP_FILE)), false);
  fs.rmSync(dir, { recursive: true });
});
