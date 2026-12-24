// Review of W-FILM-METHOD: ways a part passed the gate without being on
// file or true, and a kept result lost between orders. Nothing is sent.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { keepResult, readRecord, RECORD }
  from './lib/social-genfilm-models.mjs';
import { planShots } from './lib/social-genfilm-plan.mjs';
import { preparedGate, preparedRefusal }
  from './lib/social-genfilm-prepared.mjs';
import { SPOKEN } from './lib/genfilm-fakes.mjs';
import { wholeList } from './lib/genfilm-prepared-kit.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'rev-'));
const SILENT = { shots: SPOKEN.shots.map(({ line: _l, ...s }) => ({ ...s,
  seconds: 4 })) };

function faults(change, film = SILENT) {
  const dir = tmp();
  const list = { ...wholeList(dir), testTake: [{ files: [{ model: 'x',
    file: 'test.mp4' }], pass: true, judged: 'ok' }] };
  change(list, dir);
  return preparedRefusal(film, { dir, list, plan: planShots(film).shots })
    .join('; ');
}

test('a folder is not a file on file', () => {
  assert.match(faults((l) => { l.cast[0].sheet = '..'; }),
    /file \.\. is not on file/);
  assert.match(faults((l) => { l.shotList[0].blender = { file: '..' }; }),
    /Blender version \.\. is not on file/);
});

test('the order\'s own plate is not a made reference', () => {
  const dir = tmp();
  const list = wholeList(dir);
  fs.copyFileSync(path.join(dir, 'cast.png'), path.join(dir, 'p1.png'));
  list.cast[0].sheet = 'p1.png';
  const got = preparedGate({ film: { ...SILENT, prepared: list }, dir,
    id: 'p1', approved: true, plan: planShots(SILENT).shots });
  assert.match(got.refused?.error ?? '', /sheet file p1\.png is the piece's/);
  assert.equal(got.test, undefined);
});

test('"no people" is refused when a shot has a person', () => {
  assert.match(faults((l) => {
    l.cast = { none: 'none' };
    l.clothes = { none: 'none' };
    l.shotList[0].person = true;
  }), /says no people but/);
});

test('national dress named in Arabic is refused', () => {
  for (const w of ['رجل بكندورة بيضاء', 'يلبس الغترة']) {
    assert.match(faults((l) => { l.shotList[0].action = w; }), /Emirati/, w);
  }
});

test('two orders with a piece of the same id both keep their result', () => {
  const file = path.join(tmp(), 'record.json');
  fs.copyFileSync(RECORD, file);
  const take = { moreReal: 'happy_wan', pass: true, shot: { framing: 'wide' },
    files: [{ model: 'happy_wan' }] };
  const before = readRecord(file).entries.length;
  const [a, b] = [tmp(), tmp()];
  for (const dir of [a, a, b]) keepResult({ id: 'p1', take, index: 0,
    file, dir });
  assert.equal(readRecord(file).entries.length, before + 2);
});

test('the beat rule keeps whole frames at 30 fps for other motion', () => {
  const doc = fs.readFileSync(new URL('../skills/sound-designer/frameworks/'
    + 'music-bed-and-cut-to-beat.md', import.meta.url), 'utf8');
  assert.match(doc, /30 fps[^.]*100 bpm is 18/);
});
