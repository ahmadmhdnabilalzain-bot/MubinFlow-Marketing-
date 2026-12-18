// LEDGER 4ov, 4ow: the film references of the floor have their motion
// note as evidence; one without a valid note is not seen.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import {
  SECTIONS, wordFloor, wordsOf, writeNote,
} from './lib/motion-notes.mjs';
import {
  videoEvidence, videoNoteProblems, videoReferences,
} from './lib/video-floor.mjs';
import {
  aspectsOf, coverageProblems, referencesOf,
} from './lib/visual-floor.mjs';

const floor = JSON.parse(fs.readFileSync('org/reference-floor.json', 'utf8'));
const films = videoReferences(floor);
const words = (n) => Array.from({ length: n }, (_, i) => `w${i}`).join(' ');

function note(sha256, d) {
  const rows = Math.ceil(d / 2);
  const per = Math.ceil(wordFloor(d) / (rows * 4 + SECTIONS.length)) + 1;
  const n = { sha256, measured: { durationS: d, fpsStated: 30,
    fpsAverage: 30, width: 1280, height: 720, aspectRatio: '16:9',
    frames: d * 30, duplicateFrames: 0, droppedFrames: 0, cutCount: 3,
    cutTimes: [1, 2, 3], hasAudio: true, sampleRateHz: 44100,
    loudnessLufs: -14 }, timeline: Array.from({ length: rows }, (_, i) => ({
    start: i * 2, end: Math.min(d, i * 2 + 2), what: words(per),
    direction: words(per), speed: words(per), easing: words(per),
    smooth: true })), sections: Object.fromEntries(SECTIONS.map((k) => [k,
    k === 'music' ? `${words(per)} estimated` : words(per)])),
  archetypes: [{ kind: 'commercial', from: 0, to: d }],
  sheet: Object.fromEntries(['continuity', 'performance',
    'cinematography', 'realism'].map((k) => [k, words(per)])),
  arabicCaptions: [], model: 'm', date: 'd' };
  return { ...n, words: wordsOf(n) };
}
const rootWith = (make) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'video-floor-'));
  for (const f of films) make(f, root);
  return root;
};

test('4ov, 4ow: both films are video references of story and ad', () => {
  assert.deepEqual(films.map((f) => f.id).sort(),
    ['gpt-astra-intro', 'solace-agent-mesh']);
  for (const k of ['story', 'ad']) {
    assert.ok(referencesOf(k).includes('gpt-astra-intro'));
    assert.ok(referencesOf(k).includes('solace-agent-mesh'));
  }
});

test('4ov, 4ow: a film with a valid note is seen, judged on motion', () => {
  const root = rootWith((f, r) => writeNote(note(f.note, 30), r));
  const ev = videoEvidence(floor, aspectsOf, root);
  assert.deepEqual(Object.keys(ev).sort(), films.map((f) => f.id).sort());
  for (const f of films) {
    assert.equal(ev[f.id].aspects.motion, 'pictures');
    assert.equal(ev[f.id].aspects.colour, 'absent');
    assert.equal(ev[f.id].length > 0, true);
  }
  const verdict = { kind: 'story', references: films.map((f) => ({
    id: f.id })), aspects: { motion: { ours: 8, refs: Object.fromEntries(
    films.map((f) => [f.id, 8])) } }, ours: { motion: 8 } };
  const lost = coverageProblems(verdict, ev, []).join(' ');
  for (const f of films) assert.doesNotMatch(lost, new RegExp(
    `not seen and not named:.*${f.id}`));
});

test('4ov, 4ow: with no note a film is not seen and blocks a pass', () => {
  const ev = videoEvidence(floor, aspectsOf, rootWith(() => {}));
  assert.deepEqual(ev, {});
  const out = coverageProblems({ kind: 'story', references: [], aspects: {},
    ours: {} }, ev, []).join(' ');
  for (const f of films) assert.match(out, new RegExp(f.id));
  assert.match(out, /not seen and not named/);
});

test('4ov, 4ow: a note below the floor is not evidence', () => {
  const root = rootWith((f, r) => {
    const n = note(f.note, 30);
    writeNote(n, r);
    const file = path.join(r, 'org/motion-notes', `${f.note}.json`);
    const j = JSON.parse(fs.readFileSync(file, 'utf8'));
    j.sections.hook = '';
    fs.writeFileSync(file, JSON.stringify(j));
  });
  assert.deepEqual(videoEvidence(floor, aspectsOf, root), {});
  assert.match(videoNoteProblems(films[0].note, root).join(), /words|hook/);
  const out = coverageProblems({ kind: 'ad', references: [], aspects: {},
    ours: {} }, videoEvidence(floor, aspectsOf, root), []).join(' ');
  for (const f of films) assert.match(out, new RegExp(f.id));
});

test('4ov, 4ow: a note for another film is not evidence', () => {
  const root = rootWith((f, r) => writeNote(note('c'.repeat(64), 30), r));
  const other = path.join(root, 'org/motion-notes');
  fs.copyFileSync(path.join(other, `${'c'.repeat(64)}.json`),
    path.join(other, `${films[0].note}.json`));
  assert.match(videoNoteProblems(films[0].note, root).join(),
    /another video/);
});

test('4ov, 4ow: the notes on file for both films meet the rules', () => {
  for (const f of films) {
    const root = path.resolve('.');
    assert.deepEqual(videoNoteProblems(f.note, root), [], f.id);
  }
});
