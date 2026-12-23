// A film is prepared before any request (LEDGER 5at): each missing part
// of the prepared list refuses the film before any paid call, and the
// method guide reaches the writers and judges. Nothing is sent.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { forCall } from './lib/actions.mjs';
import { craftFor } from './lib/craft-handover.mjs';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { PREPARED } from './lib/social-genfilm-prepared.mjs';
import { wholeList } from './lib/genfilm-prepared-kit.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'prep-'));
const PAID = ['portrait', 'speech', 'shot', 'music', 'dubRelip'];
/** The real gate: the fake ports without their `prepared` door. */
const real = (log) => ({ ...fakePorts(log), prepared: undefined });

async function make(prepared, film = SPOKEN, dir = tmp()) {
  const log = [];
  const r = await makeGenFilm({ w: { film: { ...film, prepared } },
    plate: Buffer.from('p'), id: 'p1', dir, d: real(log) });
  return { r, dir, paid: log.filter((l) => PAID.includes(l.name)) };
}

test('a whole list lets the film be made', async () => {
  const dir = tmp();
  const { r, paid } = await make(wholeList(dir), SPOKEN, dir);
  assert.equal(r.error, undefined);
  assert.ok(paid.some((l) => l.name === 'shot'));
});

for (const part of PREPARED) {
  test(`a missing ${part} refuses the film before any paid call`,
    async () => {
      const dir = tmp();
      const list = wholeList(dir);
      delete list[part];
      const { r, paid } = await make(list, SPOKEN, dir);
      assert.match(r.error, new RegExp(`no ${part}\\b`));
      assert.equal(r.unprepared, true);
      assert.deepEqual(paid, []);
      const filed = JSON.parse(fs.readFileSync(path.join(dir,
        r.prepared), 'utf8'));
      assert.ok(filed.missing.some((m) => m.includes(part)));
    });
}

test('no list at all is refused, naming the parts', async () => {
  const { r, paid } = await make(undefined);
  assert.match(r.error, /nothing paid was sent.*story.*testTake/s);
  assert.deepEqual(paid, []);
});

test('a picture part must be a real file beside the piece', async () => {
  const dir = tmp();
  const list = wholeList(dir);
  list.cast[0].sheet = 'no-such.png';
  list.testTake.file = '../escape.mp4';
  const { r } = await make(list, SPOKEN, dir);
  assert.match(r.error, /cast 1: sheet file no-such\.png is not on file/);
  assert.match(r.error, /testTake: its file is not on file/);
});

test('every shot has its line in the shot list', async () => {
  const dir = tmp();
  const list = wholeList(dir);
  list.shotList.pop();
  const { r } = await make(list, SPOKEN, dir);
  assert.match(r.error, /shotList has no line for shot s2/);
});

test('no people or no product is said on the list, never skipped',
  async () => {
    const dir = tmp();
    const quiet = { shots: [{ scene: 'A tray of loaves', seconds: 3 }] };
    const list = { ...wholeList(dir), cast: { none: 'no people' },
      clothes: { none: 'no people' }, props: { none: 'no product' } };
    list.shotList = list.shotList.slice(0, 1);
    assert.equal((await make(list, quiet, dir)).r.error, undefined);
    const spoken = await make(list, SPOKEN, dir);
    assert.match(spoken.r.error, /cast says no people but/);
  });

test('parts filed by a later unit are read beside the piece', async () => {
  const dir = tmp();
  const { testTake, ...list } = wholeList(dir);
  fs.writeFileSync(path.join(dir, 'p1-made-parts.json'),
    JSON.stringify({ testTake }));
  assert.equal((await make(list, SPOKEN, dir)).r.error, undefined);
});

const METHOD = /## The prepared list/;
for (const id of ['film-script', 'film-shot', 'talking-person',
  'picture-person']) {
  for (const review of [false, true]) {
    test(`the method reaches the ${review ? 'judge' : 'writer'} of ${id}`,
      () => {
        const c = forCall({ declared: [id], review });
        assert.match(c.block, METHOD);
        assert.deepEqual(c.gaps.filter((g) => /film-method/.test(g.why)),
          []);
      });
  }
}

test('the loop\'s film craft pages carry the method', () => {
  for (const work of ['film-write', 'film-judge']) {
    assert.match(craftFor({ work, people: true }).text, METHOD, work);
  }
});
