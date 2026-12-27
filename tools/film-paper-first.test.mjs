// A film whose music library or reference picture cannot be read waits and
// says which file: it never goes on without it, and no raw fault reaches a
// person.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { libraryBed } from './lib/social-genfilm-bed.mjs';
import { readRef } from './lib/social-genfilm-shotrefs.mjs';
import { castPicture } from './lib/social-genfilm-ready.mjs';
import { drawCast } from './lib/social-genfilm-draw.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'fp-'));
const FILM = { sector: 'cafe', shots: [{ scene: 'A cup', seconds: 5 }] };

const bedOf = (beds, film = FILM) => libraryBed({ film, seconds: 9,
  id: 'p1', dir: tmp(), d: { beds, castBed: async () => ({ id: null }) } });

test('a cut music library holds the film, never a film without music',
  async () => {
    const beds = tmp();
    fs.writeFileSync(path.join(beds, 'index.json'), '{"tracks":[');
    await assert.rejects(bedOf(beds), (e) => e.unprepared === true
      && /unreadable: the music library .*index\.json/.test(e.message)
      && /put it back/.test(e.message));
    // a plan with no music reads no library
    assert.equal((await bedOf(beds, { ...FILM, music: 'none' })).verdict,
      'none');
  });

const spoil = {
  emptied: (f) => fs.writeFileSync(f, ''),
  'a folder': (f) => fs.mkdirSync(f),
};

for (const [how, make] of Object.entries(spoil)) {
  test(`a reference picture ${how} is named, never sent or raw`, () => {
    const dir = tmp();
    make(path.join(dir, 'face.png'));
    assert.throws(() => readRef(dir, 'face.png', 2, 'picture face.png'),
      (e) => e.unprepared === true
        && /shot 2: unreadable: .*face\.png cannot be read/.test(e.message)
        && /put it back/.test(e.message) && !/EISDIR: illegal/.test(e.message
          .split('(')[0]));
  });
}

test('a cast picture emptied or gone is named, never sent', () => {
  const dir = tmp();
  const list = { cast: [{ lead: true, sheet: 'face.png' }] };
  const named = (e) => e.unprepared === true
    && /unreadable: the cast picture .*face\.png cannot be read/
      .test(e.message) && /put it back/.test(e.message);
  assert.throws(() => castPicture(list, dir, 0), named);
  fs.writeFileSync(path.join(dir, 'face.png'), '');
  assert.throws(() => castPicture(list, dir, 0), named);
});

for (const [how, make] of Object.entries(spoil)) {
  test(`a drawn cast picture ${how} is named, and no seat is asked`,
    async () => {
      const dir = tmp();
      make(path.join(dir, 'p1-cast-1.png'));
      await assert.rejects(drawCast({ dir, id: 'p1', d: {}, film: {},
        made: { cast: [{ role: 'the baker', sheet: 'p1-cast-1.png' }] },
        keep() {} }), (e) => e.unprepared === true
        && /unreadable: the kept picture .*p1-cast-1\.png/.test(e.message)
        && /put it back/.test(e.message));
    });
}
