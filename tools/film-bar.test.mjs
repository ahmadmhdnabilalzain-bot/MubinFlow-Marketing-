// 5ar: a finished film is delivered only with the record of its compare
// against the written bar. Fake doors stand in for the watch.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { barFault, comparedWithBar, readBar } from './lib/film-bar.mjs';
import { compareBarDoor } from './lib/film-bar-door.mjs';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'bar-'));
const film = () => {
  const f = path.join(tmp(), 'f.mp4'); fs.writeFileSync(f, 'film');
  return f;
};
const all = (pass, seen = 'clean') => Object.fromEntries(readBar().aspects
  .map((a) => [a.id, { pass, seen }]));
const make = (d, dir = tmp()) => makeGenFilm({ w: { film: SPOKEN },
  plate: Buffer.from('p'), id: 'p2', dir, d }).then((r) => [r, dir]);

test('5ar: the written bar says the owner\'s lines, and says no audit of '
  + 'the films is in it yet', () => {
  assert.deepEqual(readBar().aspects.map((a) => a.id), ['quality',
    'editing', 'vfx', 'sfx', 'people']);
  assert.equal(readBar().fromFilms, false);
});

test('5ar: a delivered film carries the record of its compare', async () => {
  const [r, dir] = await make(fakePorts([]));
  assert.equal(r.error, undefined, r.error);
  assert.equal(r.bar.file, 'p2-bar.json');
  const rec = JSON.parse(fs.readFileSync(path.join(dir, r.bar.file), 'utf8'));
  assert.equal(barFault(rec, path.join(dir, 'p2.mp4')), '');
});

test('5ar: no watch, a failed line or an unjudged line refuses delivery',
  async () => {
    for (const [compareBar, why] of [
      [undefined, /no watch to compare/],
      [async () => ({ aspects: { ...all(true), sfx: { pass: false,
        seen: 'no sound on the pour' } } }), /sfx: no sound on the pour/],
      [async () => ({ aspects: { ...all(true), vfx: undefined } }),
        /vfx: not judged/]]) {
      const [r] = await make({ ...fakePorts([]), compareBar });
      assert.match(r.error, why);
      assert.equal(r.file, undefined);
      assert.equal(r.unprepared, true);
    }
  });

test('5ar: a record of another file does not pass', async () => {
  const out = film();
  const d = { compareBar: async () => ({ aspects: all(true) }) };
  await comparedWithBar({ out, id: 'x', dir: path.dirname(out), d });
  const rec = JSON.parse(fs.readFileSync(path.join(path.dirname(out),
    'x-bar.json'), 'utf8'));
  fs.writeFileSync(out, 'changed');
  assert.match(barFault(rec, out), /another file/);
  assert.match(barFault(undefined, out), /no comparison/);
});

test('5ar: the real door gives the judge every line and what was seen',
  async () => {
    const asked = [];
    const door = compareBarDoor({ model: 'm', watch: async (_f, prompt) => {
      asked.push(prompt);
      return { seen: { sfx: 'a pour', vfx: 'none' } };
    }, ask: async (a) => { asked.push(a.task);
      return { text: '{"aspects":{"sfx":{"pass":true,"seen":"a pour"}}}' };
    } });
    const lines = [{ id: 'sfx', bar: 'fits' }, { id: 'vfx', bar: 'hidden' }];
    const got = await door('f.mp4', lines);
    assert.equal(got.aspects.sfx.pass, true);
    assert.match(asked[0], /sfx, vfx/);
    assert.match(asked[1], /vfx: hidden/);
    const thin = compareBarDoor({ watch: async () => ({ seen: {
      sfx: 'a pour' } }), ask: async () => { throw new Error('asked'); } });
    await assert.rejects(thin('f.mp4', lines), /every line/);
  });
