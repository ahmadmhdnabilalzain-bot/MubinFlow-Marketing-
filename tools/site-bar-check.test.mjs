import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  flatGrid, maxEmptyRect, emptyFraction, distinctSizes, dominantSize,
  typeRatio, nextStop, percent, mergeText,
} from './lib/bar-check/measure.mjs';
import {
  findPlaceholders, hasArabic, isArabicFace, familyList, stackHasArabicFace,
  findLatinRuns, isReordered, stylesChanged, shortLabel,
} from './lib/bar-check/rules.mjs';
import { parseArgs, exitCode, formatText } from './lib/bar-check/report.mjs';
import { voidsResult, ratioResult, statesResult } from
  './lib/bar-check/checks.mjs';

function image(w, h, paint) {
  const d = new Uint8ClampedArray(w * h * 4).fill(255);
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const v = paint(x, y);
      if (v !== null) d.fill(v, (y * w + x) * 4, (y * w + x) * 4 + 3);
    }
  }
  return d;
}

test('a blank image is all flat', () => {
  const g = flatGrid(image(32, 16, () => null), 32, 16, 8, 10);
  assert.deepEqual([g.cols, g.rows], [4, 2]);
  assert.ok(g.flat.every((v) => v === 1));
});

test('a black stripe breaks the cells it touches', () => {
  const d = image(32, 16, (x, y) => (y === 3 ? 0 : null));
  const g = flatGrid(d, 32, 16, 8, 10);
  assert.deepEqual(g.flat, [0, 0, 0, 0, 1, 1, 1, 1]);
});

test('maxEmptyRect finds the biggest block of flat cells', () => {
  const flat = [1, 1, 0, 1, 1, 0, 1, 1, 1];
  const r = maxEmptyRect(flat, 3, 3);
  assert.equal(r.area, 6);
  assert.equal(emptyFraction(r, 3, 3), 6 / 9);
});

test('maxEmptyRect is zero when nothing is flat', () => {
  assert.equal(maxEmptyRect([0, 0, 0, 0], 2, 2).area, 0);
});

test('a full-width band counts as one rectangle', () => {
  const flat = [0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1];
  const r = maxEmptyRect(flat, 4, 3);
  assert.deepEqual([r.area, r.w, r.h], [8, 4, 2]);
});

test('distinctSizes rounds fluid sizes and sorts', () => {
  assert.deepEqual(distinctSizes([16, 16.4, 48.2, 14]), [14, 16, 48]);
});

test('dominantSize is the size with most characters', () => {
  const e = [{ size: 16, chars: 900 }, { size: 48, chars: 20 }];
  assert.equal(dominantSize(e), 16);
  assert.equal(dominantSize([]), null);
});

test('typeRatio divides and guards missing values', () => {
  assert.equal(typeRatio(64, 16), 4);
  assert.equal(typeRatio(null, 16), null);
});

test('nextStop moves half a viewport and stops at the end', () => {
  assert.equal(nextStop(0, 900, 5000), 450);
  assert.equal(nextStop(4800, 900, 5000), 5000);
  assert.equal(percent(0.3333), '33.3%');
});

test('placeholders are found in visible text', () => {
  const t = 'Hello\nYour brand here\nLorem ipsum\nA real line\nExample Inc.';
  assert.equal(findPlaceholders(t).length, 3);
  assert.deepEqual(findPlaceholders('Fixed price, AED 4,900'), []);
  assert.equal(findPlaceholders('TODO fix this').length, 1);
  assert.deepEqual(findPlaceholders('Define your brand guardrails'), []);
});

test('Arabic text is detected', () => {
  assert.equal(hasArabic('مرحبا'), true);
  assert.equal(hasArabic('hello'), false);
});

test('known Arabic faces match by name and by file name', () => {
  assert.equal(isArabicFace('IBM Plex Sans Arabic'), true);
  assert.equal(isArabicFace('IBMPlexSansArabic-Regular'), true);
  assert.equal(isArabicFace('Cairo'), true);
  assert.equal(isArabicFace('Inter'), false);
  assert.equal(isArabicFace('DejaVu Sans'), false);
  assert.equal(isArabicFace(''), false);
});

test('a font stack is judged by any Arabic face in it', () => {
  assert.deepEqual(familyList('"Inter", Cairo, sans-serif'),
    ['Inter', 'Cairo', 'sans-serif']);
  assert.equal(stackHasArabicFace('Inter, Cairo, sans-serif'), true);
  assert.equal(stackHasArabicFace('Inter, Arial, sans-serif'), false);
});

test('Latin runs are found with positions', () => {
  const runs = findLatinRuns('اشترِ iPhone 15 Pro الآن');
  assert.equal(runs.length, 1);
  assert.equal(runs[0].text, 'iPhone 15 Pro');
  assert.equal(findLatinRuns('بدون لاتيني').length, 0);
});

test('isReordered accepts the correct right to left order', () => {
  const run = { left: 100, right: 160, top: 0, bottom: 20 };
  const prev = { left: 165, right: 175, top: 0, bottom: 20 };
  const next = { left: 85, right: 95, top: 0, bottom: 20 };
  assert.equal(isReordered(prev, run, next), false);
});

test('isReordered flags a neighbour on the wrong side', () => {
  const run = { left: 100, right: 160, top: 0, bottom: 20 };
  const prev = { left: 60, right: 70, top: 0, bottom: 20 };
  assert.equal(isReordered(prev, run, null), true);
  const next = { left: 170, right: 180, top: 0, bottom: 20 };
  assert.equal(isReordered(null, run, next), true);
});

test('isReordered ignores neighbours on another line', () => {
  const run = { left: 100, right: 160, top: 0, bottom: 20 };
  const prev = { left: 60, right: 70, top: 40, bottom: 60 };
  assert.equal(isReordered(prev, run, null), false);
});

test('stylesChanged compares snapshots', () => {
  assert.equal(stylesChanged([['a']], [['a']]), false);
  assert.equal(stylesChanged([['a']], [['b']]), true);
  assert.equal(shortLabel('  a   b  '), 'a b');
  assert.equal(shortLabel('x'.repeat(50), 10).length, 10);
});

test('parseArgs reads url, lang and json', () => {
  const o = parseArgs(['http://x', '--lang', 'ar', '--json']);
  assert.deepEqual(o, { url: 'http://x', lang: 'ar', json: true });
  assert.throws(() => parseArgs([]));
  assert.throws(() => parseArgs(['http://x', '--lang', 'fr']));
  assert.throws(() => parseArgs(['http://x', '--bad']));
});

test('exit code and text follow the FAIL results', () => {
  const ok = [{ id: 'a', status: 'PASS', evidence: 'fine' }];
  const bad = [...ok, { id: 'b', status: 'FAIL', evidence: 'no' }];
  assert.equal(exitCode(ok), 0);
  assert.equal(exitCode(bad), 1);
  assert.match(formatText('u', bad), /result: FAIL \(1 pass, 1 fail\)/);
});

function tourWith(fraction) {
  const steps = [{ y: 900, void: { fraction } }];
  return { 1440: { steps, text: {}, covered: new Map() } };
}

test('voidsResult fails above a third empty', () => {
  assert.equal(voidsResult(tourWith(0.4)).status, 'FAIL');
  assert.equal(voidsResult(tourWith(0.3)).status, 'PASS');
});

test('ratioResult fails below four', () => {
  const t = (h1) => ({ text: { h1, entries: [{ size: 16, chars: 9 }] } });
  assert.equal(ratioResult({ 1440: t(64), 375: t(40) }).status, 'FAIL');
  assert.equal(ratioResult({ 1440: t(64), 375: t(64) }).status, 'PASS');
});

test('statesResult reports failing elements', () => {
  const st = { total: 9, tested: 3, fails: [
    { label: 'Buy', hover: false, focus: true },
  ] };
  const r = statesResult(st);
  assert.equal(r.status, 'FAIL');
  assert.match(r.evidence, /"Buy" \(no hover\)/);
});

test('mergeText keeps the larger h1 and every size', () => {
  const a = { entries: [{ size: 80, chars: 20 }], h1: 80, text: 'a' };
  const b = { entries: [{ size: 16, chars: 90 }], h1: null, text: 'b' };
  const m = mergeText(a, b);
  assert.equal(m.h1, 80);
  assert.equal(m.entries.length, 2);
  assert.equal(m.text, 'a\nb');
});
