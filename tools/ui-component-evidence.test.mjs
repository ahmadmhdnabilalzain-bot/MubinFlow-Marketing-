// The ui-component references (w-ui-floor): each one of the floor has a
// row in org/visual-evidence.json that is seen with pictures held by
// hash in the references repository, or is "not seen" with its reason;
// none is dropped, and none lists a picture that no hash list holds.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { hashedPictures } from './check-visual-evidence.mjs';
import { referencesOf } from './lib/visual-floor.mjs';
import { readRefused } from './lib/refused.mjs';
import { picturesOf } from './floor-all.mjs';

const ev = JSON.parse(fs.readFileSync('org/visual-evidence.json', 'utf8'));
const refused = new Set(readRefused().map((r) => r.path));
const held = new Set([...hashedPictures(), ...refused]);
const rows = (id) => ev.entries.filter((e) => e.id === id);
const text = (v) => [v?.reason ?? v].flat(9).join(' ').trim();

test('every ui-component reference has exactly one evidence row', () => {
  const ids = referencesOf('ui-component');
  assert.ok(ids.length >= 7, 'the seven libraries of the brief are listed');
  for (const id of ids) assert.equal(rows(id).length, 1, id);
});

test('a row is seen with held pictures on every page, or not seen with '
  + 'a reason', () => {
  for (const id of referencesOf('ui-component')) {
    const [e] = rows(id);
    if (e.notSeen !== undefined) {
      assert.ok(text(e.notSeen).length > 10, `${id}: notSeen has no reason`);
      assert.deepEqual(e.pages, [], `${id}: not seen but has pages`);
      continue;
    }
    assert.ok(e.pages.length >= 3, `${id}: three pages at least`);
    for (const p of e.pages) {
      assert.ok(p.pictures.length >= 3, `${id} ${p.label}: pictures`);
      for (const f of p.pictures) assert.ok(held.has(f), `${f} not held`);
    }
  }
});

test('the pages cover phone and desktop, light and dark', () => {
  for (const id of referencesOf('ui-component')) {
    const [e] = rows(id);
    if (e.notSeen !== undefined) continue;
    const all = e.pages.flatMap((p) => p.pictures).join(' ');
    for (const k of ['-light-d1', '-dark-d1', '-light-p1', '-dark-p1']) {
      assert.ok(all.includes(k), `${id} lacks ${k}`);
    }
  }
});

test('the five aspects of the kind each have pictures or a reason', () => {
  for (const id of referencesOf('ui-component')) {
    const [e] = rows(id);
    if (e.notSeen !== undefined) continue;
    for (const a of ['type', 'colour', 'layout', 'icons', 'texture']) {
      const x = e.aspects[a];
      assert.ok(x?.pictures?.length > 0 || text(x?.absent).length > 5,
        `${id}: aspect ${a}`);
      for (const f of x?.pictures ?? []) assert.ok(held.has(f), f);
    }
  }
});

test('Tailwind UI pictures are on the refused list, dated, with a reason',
  () => {
    const [e] = rows('tailwindcss.com');
    const pics = e.pages.flatMap((p) => p.pictures);
    assert.ok(pics.length >= 9);
    for (const p of pics) {
      const r = readRefused().find((x) => x.path === p);
      assert.ok(r, `${p} not listed`);
      assert.equal(r.reason, 'sign-in wall');
      assert.match(r.date, /^\d{4}-\d{2}-\d{2}$/);
    }
  });

test('the gate leaves a refused reference out and does not throw', () => {
  const evid = Object.assign({}, { 'tailwindcss.com': Object.assign(
    rows('tailwindcss.com')[0].pages.flatMap((p) => p.pictures),
    { aspects: {}, aspectPictures: [] }) });
  const r = picturesOf('ui-component', evid);
  assert.equal(r.pictures['tailwindcss.com'], undefined);
});
