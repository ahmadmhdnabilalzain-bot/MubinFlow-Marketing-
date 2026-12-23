import test from 'node:test';
import assert from 'node:assert/strict';
import { count, shortcode } from './social-study-collect.mjs';
import { agree, claimsOf, quoted, sheetText } from
  './social-study-agree.mjs';
import { estimateGemini, scoreCheck, tokens } from
  './social-study-bakeoff.mjs';
import { parseArgs, reportTask, factsOf, STUDY } from './social-study.mjs';

const note = (text) => ({ sections: { captions: text }, timeline: [],
  measured: { durationS: 23, cutCount: 12 } });

test('count reads K and M figures', () => {
  assert.equal(count('87.9K followers', 'followers'), 87900);
  assert.equal(count('1,004 posts', 'posts'), 1004);
  assert.equal(count('1.2M followers', 'followers'), 1200000);
  assert.equal(count('nothing here', 'followers'), null);
});

test('shortcode takes the post or reel code', () => {
  assert.equal(shortcode('https://www.instagram.com/p/Dg9fu7OJm-m/?x=1'),
    'Dg9fu7OJm-m');
  assert.equal(shortcode('https://www.instagram.com/someone/'), null);
});

test('parseArgs needs a handle and an output folder', () => {
  assert.deepEqual(parseArgs(['--ig', 'h', '--out', 'o']),
    { ig: 'h', out: 'o' });
  assert.throws(() => parseArgs(['--ig', 'h']), /needs/);
  assert.throws(() => parseArgs(['ig', 'h']), /bad argument/);
});

test('quoted strings and years are the claims of a sheet', () => {
  assert.deepEqual(quoted('text "Make your" and \u201cNEW YEAR\u201d'),
    ['make your', 'new year']);
  const c = claimsOf(note('The text "NEW YEAR 2027" appears in 2027'));
  assert.ok(c.includes('new year 2027') && c.includes('2027'));
});

test('single quotes count, apostrophes do not', () => {
  assert.deepEqual(quoted("text 'Make your' at 3s; it's the guests' day"),
    ['make your']);
});

test('a claim is kept when two passes agree, else unverified', () => {
  const a = note('"Celebrate" and "NEW YEAR 2024"');
  const b = note('"Celebrate" and "NEW YEAR 2027"');
  const v = agree(a, b);
  assert.ok(v.kept.includes('celebrate'));
  assert.ok(v.unverified.includes('new year 2024'));
  assert.ok(v.unverified.includes('new year 2027'));
});

test('a claim the embed holds is kept even when one pass has it', () => {
  const v = agree(note('"Ya Salam Ya Dubai"'), note('"other"'),
    'audio: Ya Salam Ya Dubai');
  assert.ok(v.kept.includes('ya salam ya dubai'));
  assert.ok(v.unverified.includes('other'));
});

test('the sheet text carries the figures and sections', () => {
  assert.match(sheetText(note('x')), /23 s, 12 cuts/);
  assert.match(sheetText(null), /no sheet/);
});

test('scoreCheck counts true, false and unverified claims', () => {
  const s = scoreCheck(note('"a b" "c d"'), note('"a b" "e f"'), '',
    ['a b', 'e f'], ['c d']);
  assert.deepEqual([s.keptTrue, s.unverifiedTrue, s.falseKept,
    s.falseFlagged], [1, 1, 0, 1]);
});

test('the report task tells Claude to use only kept claims as fact', () => {
  const t = reportTask([{ title: 'Reel 1 claims', text: 'KEPT: x' }]);
  assert.match(t, /--- Reel 1 claims\nKEPT: x/);
  assert.match(STUDY, /only if it is listed as kept/);
  assert.match(STUDY, /Never invent/);
  assert.match(factsOf({ likes: 5, caption: 'c', alt: 'a' }, 0),
    /Post 1: likes 5/);
});

test('the Gemini estimate is small and grows with the answer', () => {
  const a = estimateGemini(2000, 'x'.repeat(3500));
  assert.ok(a > 0 && a < 0.01 && estimateGemini(2000, 'x'.repeat(7000)) > a);
  assert.equal(tokens('abcdefg'), 2);
});
