// The camera, light, colour and cut craft (index of CAM lines): the
// lines exist and are held by one file each and by the review list;
// the order steps that plan shots, sound or titles name the lines they
// use; a film plan names the lines it used; the dry run on two UAE
// briefs uses them and makes no call.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { knownLines, craftOf, LINE_ID } from './lib/craft-lines.mjs';
import { planShots, filmRefusal } from './lib/social-genfilm-plan.mjs';
import { BRIEFS, report } from './craft-dry-run.mjs';

const read = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url),
  'utf8');
const G = 'skills/generation-specialist/';
const FILES = ['craft-shot-size-and-lens', 'craft-camera-moves-by-model',
  'craft-light-setups', 'craft-continuity', 'craft-cutting-rhythm',
  'craft-colour-and-looks'].map((n) => `${G}frameworks/${n}.md`);
const REVIEW = `${G}checklists/camera-colour-review.md`;
/** The order steps that plan shots, sound or titles. */
export const STEPS = [
  'skills/social-media-manager/playbooks/video-brief.md',
  'skills/film-producer/playbooks/write-the-production-plan.md',
  'skills/film-producer/playbooks/plan-a-hero-film.md',
  'skills/film-editor/playbooks/write-a-film-brief.md'];

test('the index defines the lines, each in a craft file and a check',
() => {
  const ids = [...knownLines().keys()];
  assert.ok(ids.length >= 45, `${ids.length} lines`);
  const body = FILES.map(read).join('\n');
  const review = read(REVIEW);
  for (const id of ids) {
    assert.ok(body.includes(`${id}.`), `${id} is not defined in a file`);
  }
  const used = new Set(review.match(LINE_ID));
  assert.ok(used.size >= 30, `review cites ${used.size} lines`);
  for (const id of used) assert.ok(ids.includes(id), `${id} unknown`);
});

test('every file of the set is under 300 lines and carries a source',
() => {
  for (const f of [...FILES, REVIEW, `${G}frameworks/craft-camera-`
    + 'colour-index.md']) {
    const t = read(f);
    assert.ok(t.split('\n').length < 300, f);
    assert.match(t, /^Verified: 2026-12-21$/m, f);
  }
  for (const f of FILES) assert.match(read(f), /\[S\d+\]/, f);
});

test('the order steps name the craft lines they used, all real',
() => {
  const ids = knownLines();
  for (const f of STEPS) {
    const t = read(f);
    const at = t.indexOf('Craft lines used');
    assert.ok(at >= 0, `${f} does not name its craft lines`);
    const cited = t.slice(at, at + 400).match(LINE_ID) ?? [];
    assert.ok(cited.length >= 5, `${f} cites ${cited.length} lines`);
    for (const id of cited) assert.ok(ids.has(id), `${f}: ${id}`);
  }
});

test('no file of the repository cites a line that does not exist',
() => {
  const ids = knownLines();
  for (const f of [...FILES, REVIEW, ...STEPS]) {
    for (const id of read(f).match(LINE_ID) ?? []) {
      assert.ok(ids.has(id), `${f}: ${id}`);
    }
  }
});

test('a film plan names the lines it used, and where one is missed',
() => {
  const ids = knownLines();
  const good = planShots(BRIEFS[0].film);
  assert.ok(good.craft.lines.length >= 10);
  for (const id of good.craft.lines) assert.ok(ids.has(id), id);
  for (const id of ['CAM-SZ-1', 'CAM-SZ-2', 'CAM-MV-2', 'CAM-LT-1',
    'CAM-CR-1']) assert.ok(good.craft.lines.includes(id), id);
  const bad = craftOf({ shots: [{ scene: 'A cup', seconds: 3 },
    { scene: 'Medium, push-in then pan left', seconds: 3 },
    { scene: 'Medium, locked frame', seconds: 3 },
    { scene: 'Medium, locked frame', seconds: 3 }] });
  assert.match(bad.notes.join(' | '), /shot 1 names no shot size/);
  assert.match(bad.notes.join(' | '), /2 moves .CAM-MV-2/);
  assert.match(bad.notes.join(' | '), /three shots of one size/);
});

test('the dry run on two UAE briefs: not refused, lines named, no '
  + 'call, no spend', () => {
  assert.equal(BRIEFS.length, 2);
  for (const b of BRIEFS) assert.deepEqual(filmRefusal(b.film), []);
  const text = report();
  assert.match(text, /Rimal Roastery/);
  assert.match(text, /Sahaab Skin Clinic/);
  assert.match(text, /craft lines used:/);
  assert.doesNotMatch(text, /UNKNOWN/);
  assert.match(text, /no model was called; no money was spent/);
  const src = read('tools/craft-dry-run.mjs');
  assert.doesNotMatch(src, new RegExp('fetch\\(|fakePorts|makeGenFilm|'
    + 'genfilm-ports|\\bfal\\b'));
});

test('a writer-declared craft list is used ahead of the pattern match, '
  + 'and a bad one is refused in words', () => {
  const film = { craft: ['CAM-SZ-1', 'CAM-CL-3'],
    shots: BRIEFS[0].film.shots };
  assert.deepEqual(filmRefusal(film), []);
  const p = planShots(film);
  assert.deepEqual(p.craft.lines, ['CAM-CL-3', 'CAM-SZ-1']);
  assert.equal(p.craft.declared, true);
  const bad = (c) => filmRefusal({ ...film, craft: c }).join(' | ');
  assert.match(bad(['CAM-ZZ-9']), /"CAM-ZZ-9" is not in/);
  assert.match(bad('CAM-SZ-1'), /list of CAM line ids/);
  assert.match(bad([]), /list of CAM line ids/);
  assert.match(bad(['CAM-SZ-1', 'CAM-SZ-1']), /a line twice/);
});
