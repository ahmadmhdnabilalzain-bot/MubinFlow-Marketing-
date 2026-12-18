// LEDGER 4pk: reference notes teach, they are never templates.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { register } from 'tsx/esm/api';
import { SECTIONS } from './lib/motion-notes.mjs';
import {
  allNotes, MAX_SHARE, noteOverlap, noteText, refuseCopiedNote, wordsOf,
} from './lib/note-overlap.mjs';

register();
const notes = allNotes();
const real = notes.filter((n) => n.timeline.length > 2);

// written from scratch for another client, in the maker's own words
const SPEC = 'A 15 second vertical reel for a dental clinic in Sharjah. '
  + 'Open on a close shot of a child laughing in the chair, then cut to '
  + 'the dentist holding a mirror under warm window light. Text says '
  + '"Smile checks from AED 150" in the lower third. Music is a light '
  + 'ukulele loop. End on the clinic door and the phone number, held for '
  + 'two seconds while the sign fades in from the left.';

/** A lightly edited copy of a note's timeline: every 12th word swapped. */
const edited = (n, every = 12) => n.timeline.map((e) => e.what)
  .join(' ').split(/\s+/).map((w, i) => (i % every === every - 1
    ? 'changed' : w)).join(' ');

test('4pk: the notes on file are enough to tune on', () => {
  assert.ok(real.length >= 12, `${real.length} notes`);
});

test('4pk: a spec written from scratch passes against every note', () => {
  const o = noteOverlap(SPEC, notes);
  assert.ok(o.share < MAX_SHARE, `share ${o.share}`);
  assert.doesNotThrow(() => refuseCopiedNote(SPEC, notes));
});

test('4pk: even a long original spec on motion words passes', () => {
  const long = `${SPEC} ${SPEC.replace(/dental clinic/g, 'bakery')}`
    + ' The camera is locked off, the logo eases out with a soft '
    + 'overshoot and the price card slides in from below at the third '
    + 'second with a gentle bounce.';
  assert.doesNotThrow(() => refuseCopiedNote(long, notes));
});

test('4pk: a lightly edited copy of a note timeline is refused', () => {
  for (const n of real) {
    const copy = edited(n);
    const o = noteOverlap(copy, [n]);
    assert.ok(o.share > MAX_SHARE, `${n.sha256.slice(0, 8)} ${o.share}`);
    assert.throws(() => refuseCopiedNote(copy, notes), /LEDGER 4pk/);
  }
});

test('4pk: the refusal names the note and the matching passage', () => {
  const n = real[0];
  const copy = n.timeline.slice(0, 2).map((e) => e.what).join(' ');
  assert.throws(() => refuseCopiedNote(copy, notes), (e) => {
    assert.match(e.message, new RegExp(n.sha256.slice(0, 12)));
    assert.match(e.message, /copies a reference note/);
    return true;
  });
  const o = noteOverlap(copy, notes);
  assert.equal(o.by[0].sha256, n.sha256);
  assert.ok(o.by[0].passages.length > 0);
});

test('4pk: only the same client\'s own film note is exempt', () => {
  const [a, b] = real;
  const copyA = a.timeline.slice(0, 3).map((e) => e.what).join(' ');
  assert.doesNotThrow(() => refuseCopiedNote(copyA, notes, [a.sha256]));
  assert.throws(() => refuseCopiedNote(copyA, notes, [b.sha256]),
    /LEDGER 4pk/);
  // a copy of A's words is still refused if another note also holds them
  const both = [a, { ...b, timeline: a.timeline }];
  assert.throws(() => refuseCopiedNote(copyA, both, [a.sha256]),
    /LEDGER 4pk/);
});

test('4pk: the measure is the share of 6-grams, and short texts are 0',
  () => {
    assert.equal(noteOverlap('too short', notes).share, 0);
    const n = real[0];
    const six = wordsOf(noteText(n)).slice(40, 46).join(' ');
    const o = noteOverlap(six, [n]);
    assert.equal(o.share, 1); // one 6-gram, held
    assert.equal(wordsOf('Ease-OUT, 0.4 s!').join(' '), 'ease out 0 4 s');
    assert.ok(SECTIONS.length === 14);
  });

test('4pk: the contract twin gives the same shares and refusals', async () => {
  const c = await import('../packages/contract/src/index.ts');
  const spec = [SPEC, edited(real[0]), edited(real[1], 7)];
  for (const t of spec) {
    const a = noteOverlap(t, notes);
    const b = c.marketingNoteOverlap(t, notes, SECTIONS);
    assert.equal(b.share, a.share);
    assert.deepEqual(b.by.map((x) => [x.sha256, x.share]),
      a.by.map((x) => [x.sha256, x.share]));
    assert.deepEqual(b.by[0].passages, a.by[0].passages);
    let ours = null;
    let theirs = null;
    try { refuseCopiedNote(t, notes); } catch (e) { ours = e.message; }
    try { c.marketingRefuseCopiedNote(t, notes, SECTIONS); } catch (e) {
      theirs = e.message;
    }
    assert.equal(theirs, ours);
  }
});
