// No mouth is moved on a finished clip (org/settled/README.md, lip
// movement): the film ask's `dub` field is refused in code before any
// call, and the road and paid call behind it are gone.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { filmRefusal } from './lib/social-genfilm-plan.mjs';
import { PAID } from './lib/social-genfilm-paid.mjs';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';

const WHY = /`dub` is refused: no tool moves a mouth on a finished clip/;

test('a film ask with `dub` is refused with a plain reason', () => {
  for (const dub of ['ar', 'en', '', false]) {
    assert.match(filmRefusal({ ...SPOKEN, dub }).join('|'), WHY);
  }
});

test('an order with `dub` is stopped before any paid call, a restyle '
  + 'too', async () => {
  for (const film of [{ ...SPOKEN, dub: 'ar' },
    { restyle: { file: 'a.mp4', look: 'warm' }, dub: 'ar' }]) {
    const log = [];
    const r = await makeGenFilm({ w: { film }, plate: Buffer.from('p'),
      id: 'p1', dir: fs.mkdtempSync(path.join(os.tmpdir(), 'nls-')),
      d: fakePorts(log) });
    assert.match(r.error, WHY);
    assert.deepEqual(log, []);
  }
});

test('the re-timing road and its paid call are gone', () => {
  const root = new URL('../', import.meta.url);
  assert.ok(!PAID.includes('dubRelip'));
  assert.ok(!fs.existsSync(new URL('packages/media-gen/src/dub-relip.ts',
    root)));
  for (const f of ['social-genfilm.mjs', 'social-genfilm-ports.mjs']) {
    const text = fs.readFileSync(new URL(`tools/lib/${f}`, root), 'utf8');
    assert.doesNotMatch(text, /dubRelip|planRelip|film\.dub\b.*await/);
  }
});
