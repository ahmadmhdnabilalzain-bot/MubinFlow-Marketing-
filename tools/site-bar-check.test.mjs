import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  flatGrid, maxEmptyRect, emptyFraction, distinctSizes, dominantSize,
  typeRatio, nextStop, percent, mergeText, maskRects, significantSizes,
  FLAT_TOL,
} from '../packages/site-check/src/bar/measure.mjs';
import {
  findPlaceholders, hasArabic, isArabicFace, familyList, stackHasArabicFace,
  findLatinRuns, isReordered, stylesChanged, shortLabel,
} from '../packages/site-check/src/bar/rules.mjs';
import {
  parseArgs, exitCode, formatText,
} from '../packages/site-check/src/bar/report.mjs';
import {
  voidsResult, ratioResult, statesResult, sizesResult, firstFrameResult,
  staticFallbackResult, pureColourResult, preloaderResult,
  cursorResult,
} from '../packages/site-check/src/bar/checks.mjs';
import { richMediaResult } from '../packages/site-check/src/bar/rich-media.mjs';
import {
  siteCheckProblems, coldScoreProblems, buildGateProblems, REQUIRED_CHECKS,
  BAR_ITEMS, LCP_BUDGET,
} from '../packages/site-check/src/bar/index.mjs';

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

test('ratioResult is INFO and keeps the number', () => {
  const t = (display) => ({
    text: { display, entries: [{ size: 16, chars: 9 }] },
  });
  const low = ratioResult({ 1440: t(64), 375: t(40) });
  assert.equal(low.status, 'INFO');
  assert.match(low.evidence, /375px: display 40 \/ body 16 = 2\.5/);
  assert.match(low.evidence, /below the 4:1 guide/);
  const high = ratioResult({ 1440: t(64), 375: t(64) });
  assert.equal(high.status, 'INFO');
  assert.match(high.evidence, /meets/);
});

test('statesResult reports failing elements', () => {
  const st = { total: 9, tested: 3, fails: [
    { label: 'Buy', hover: false, focus: true },
  ] };
  const r = statesResult(st);
  assert.equal(r.status, 'FAIL');
  assert.match(r.evidence, /"Buy" \(no hover\)/);
});

test('mergeText keeps the first-view display size and every size', () => {
  const a = { entries: [{ size: 80, chars: 20 }], display: 80, text: 'a' };
  const b = { entries: [{ size: 16, chars: 90 }], display: 16, text: 'b' };
  const m = mergeText(a, b);
  assert.equal(m.display, 80);
  assert.equal(m.entries.length, 2);
  assert.equal(m.text, 'a\nb');
});

test('a pale card edge is not flat at the calibrated tolerance', () => {
  const d = new Uint8ClampedArray(16 * 8 * 4).fill(255);
  for (let i = 0; i < 16 * 8; i += 1) {
    if (i % 16 >= 4) d.fill(245, i * 4, i * 4 + 3);
  }
  assert.deepEqual(flatGrid(d, 16, 8, 8, FLAT_TOL).flat, [0, 1]);
  assert.deepEqual(flatGrid(d, 16, 8, 8, 10).flat, [1, 1]);
});

test('maskRects removes cells under media from the void grid', () => {
  const flat = new Array(16).fill(1);
  const out = maskRects(flat, 4, 4, [{ l: 0, t: 0, r: 16, b: 16 }], 8);
  assert.deepEqual(out.slice(0, 8), [0, 0, 1, 1, 0, 0, 1, 1]);
  assert.equal(out.slice(8).every((v) => v === 1), true);
  assert.equal(flat.every((v) => v === 1), true);
  const w = maskRects(flat, 4, 4, [{ l: 0, t: 0, r: 32, b: 32 }], 8);
  assert.equal(maxEmptyRect(w, 4, 4).area, 0);
});

test('significantSizes drops sizes under two percent of characters', () => {
  const e = [{ size: 16, chars: 900 }, { size: 16.3, chars: 50 },
    { size: 48, chars: 30 }, { size: 11, chars: 5 }, { size: 20, chars: 25 }];
  const r = significantSizes(e);
  assert.deepEqual(r.sizes, [16, 20, 48]);
  assert.equal(r.minor, 1);
  assert.deepEqual(significantSizes([]).sizes, []);
});

test('sizesResult counts only significant sizes against the cap', () => {
  const many = [16, 17, 18, 19, 20, 21, 22, 23].map((size) => (
    { size, chars: 100 }));
  const noise = many.slice(0, 5).concat([{ size: 40, chars: 1 },
    { size: 41, chars: 1 }, { size: 42, chars: 1 }, { size: 43, chars: 1 }]);
  const tour = (entries) => ({ 1440: { text: { entries } } });
  assert.equal(sizesResult(tour(many)).status, 'FAIL');
  const r = sizesResult(tour(noise));
  assert.equal(r.status, 'PASS');
  assert.match(r.evidence, /4 minor ignored/);
});

test('firstFrameResult fails when a panel covers over 15 percent', () => {
  const f = (a, b) => ({ 1440: { cover: a, by: 'div.cookie' },
    375: { cover: b, by: '' } });
  assert.equal(firstFrameResult(f(0.1, 0.15)).status, 'PASS');
  const bad = firstFrameResult(f(0.1, 0.4));
  assert.equal(bad.status, 'FAIL');
  assert.match(bad.evidence, /375px: 40%/);
  assert.equal(bad.id, 'first frame');
});

const scan = (over = {}) => ({ canvases: [{ w: 900, gl: true }], stills: 1,
  running: 0, draws: 0, ...over });

const rich = (routes, loaded = []) => ({ loaded,
  plan: routes === null ? null : JSON.stringify({ routes }) });
const film = { kind: 'film', why: 'the product moves', from: 'order film 1',
  files: ['assets/hero.mp4'] };
const got = (r, s = scan({ canvases: [] })) => richMediaResult(r, s);

test('5bb: one of live 3D, film or made 3D, named with why', () => {
  const live = { kind: 'live-3d', why: 'the client turns it' };
  assert.equal(got(rich([live]), scan()).status, 'PASS');
  assert.equal(got(rich([film], ['/assets/hero.mp4'])).status, 'PASS');
  const stills = { kind: 'made-3d', why: 'the model, turned', from: 'm.glb',
    files: ['assets/a.webp', 'assets/b.webp'] };
  const seen = ['/assets/a.webp', '/assets/b.webp'];
  assert.equal(got(rich([stills], seen)).status, 'PASS');
  assert.match(got(rich([film, stills], [...seen, '/assets/hero.mp4']))
    .evidence, /film and made-3d/);
});

test('5bb: none, a bad plan or a stand-in fails', () => {
  for (const [r, why] of [[rich(null), /no rich-media/],
    [rich([]), /names no route/],
    [{ loaded: [], plan: '{' }, /not JSON/],
    [rich([{ ...film, why: '' }], ['/assets/hero.mp4']), /no why/],
    [rich([{ ...film, from: '' }], ['/assets/hero.mp4']), /made from/],
    [rich([film]), /does not load/],
    [rich([{ ...film, files: ['https://cdn.example/x.mp4'] }]), /not the/],
    [rich([{ ...film, files: ['a.svg'] }]), /not a made file/],
    [rich([{ kind: 'live-3d', why: 'x' }]), /no large WebGL/]]) {
    const out = got(r);
    assert.equal(out.status, 'FAIL', out.evidence);
    assert.match(out.evidence, why);
  }
  assert.equal(richMediaResult(rich(null), scan(), false).status, 'INFO');
});

test('4gv: reduced motion needs the scene stopped and a still', () => {
  const calm = scan({ draws: 0 });
  assert.equal(staticFallbackResult(scan(), calm).status, 'PASS');
  const drawing = scan({ draws: 60 });
  assert.equal(staticFallbackResult(scan(), drawing).status, 'FAIL');
  const endless = scan({ running: 2 });
  assert.equal(staticFallbackResult(scan(), endless).status, 'FAIL');
  const empty = scan({ canvases: [], stills: 0 });
  assert.equal(staticFallbackResult(scan(), empty).status, 'FAIL');
});

test('5bb: the opening is judged at the 2.5 s main content line', () => {
  assert.equal(LCP_BUDGET, 2500);
  assert.match(preloaderResult(['intro'], LCP_BUDGET).evidence, /2500 ms/);
});

test('4jg: pure colour, a late preloader and a cursor fail', () => {
  assert.equal(pureColourResult([]).status, 'PASS');
  assert.equal(pureColourResult(['white text on p']).status, 'FAIL');
  assert.equal(preloaderResult([]).status, 'PASS');
  assert.equal(preloaderResult(['preloader']).status, 'FAIL');
  const ok = { hidden: 0, followers: 0 };
  assert.equal(cursorResult({ touch: ok, reduced: ok }).status, 'PASS');
  const bad = { hidden: 1, followers: 0 };
  assert.equal(cursorResult({ touch: bad, reduced: ok }).status, 'FAIL');
});

const clean = REQUIRED_CHECKS.map((id) => ({ id, status: 'PASS',
  evidence: '' }));
const scores = Object.fromEntries(Array.from({ length: BAR_ITEMS },
  (_, i) => [i + 1, ['win', 'tie', 'win']]));
const cold = { sites: ['Fabric', 'Apple Siri', 'Endless Tools'], scores };

test('4el: no site_check run, a missing or failed check blocks', () => {
  assert.deepEqual(siteCheckProblems(clean), []);
  assert.match(siteCheckProblems([])[0], /has not run/);
  assert.match(siteCheckProblems(clean.slice(1))[0], /holds no "voids"/);
  const fail = [...clean, { id: 'x', status: 'FAIL', evidence: 'bad' }];
  assert.match(siteCheckProblems(fail)[0], /fails "x"/);
});

test('4iq: one lost or unscored item fails the cold review', () => {
  assert.deepEqual(coldScoreProblems(cold), []);
  const lost = { ...cold, scores: { ...scores, 7: ['win', 'loss', 'tie'] } };
  assert.match(coldScoreProblems(lost)[0], /item 7/);
  const part = { ...cold, scores: { ...scores, 3: ['win'] } };
  assert.match(coldScoreProblems(part)[0], /item 3/);
  assert.match(coldScoreProblems({ ...cold, sites: ['A', 'A', 'B'] })[0],
    /3 different/);
  assert.ok(coldScoreProblems(undefined).length > BAR_ITEMS);
});

test('4iq: website-build needs site_check clean and a won review', () => {
  assert.deepEqual(buildGateProblems({ results: clean, cold }), []);
  assert.ok(buildGateProblems({ results: clean }).length > 0);
  assert.ok(buildGateProblems({ cold }).length > 0);
});
