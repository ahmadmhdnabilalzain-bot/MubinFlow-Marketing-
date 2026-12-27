// LEDGER 4oh: the creative director's rubric as the judge is asked it
// and as the verdict is built. The countable faults come from code, in
// English and Arabic, whatever the judge says; a missing score is never
// read as zero; proof is not applicable without a real result.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  aggregateCd, aspectsAsked, buildCd, cdTask, judgeCd, median,
  parseCd, pieceFromCapture,
} from './lib/cd-judge.mjs';
import { parseArgs } from './cd-judge.mjs';
import { parseArgs as allArgs } from './floor-all.mjs';

const brief = (o = {}) => ({ business: 'Majlis Tea House',
  facts: ['Open daily 3pm to midnight in Al Barsha', 'A pot is AED 29'],
  results: [], ...o });
const piece = (o = {}) => ({ headline: 'Fresh mint, brass pot, no rush',
  ctas: ['Book a table'], copy: ['A pot is AED 29'], ...o });
const ASP = ['hook', 'arc', 'brand', 'copy', 'restraint'];

/** The judge's answer for these aspects, every score `n`. */
const answer = (n, aspects = ASP, o = {}) => JSON.stringify({
  scores: Object.fromEntries(aspects.map((a) => [a, n])),
  critique: Object.fromEntries(aspects.map((a) => [a, {
    visual: 'a brass pot, warm photo', copy: 'the headline',
    critique: `${a} is judged` }])),
  template: { yes: false, reason: 'its own layout' },
  notes: { concept: 'one idea', copy: 'cut the kicker',
    art: 'hold the brass' }, ...o });

test('the task quotes each aspect and what code counted', () => {
  const t = cdTask({ kind: 'post', lang: 'en', brief: brief(),
    piece: piece({ headline: 'Seamless tea', ctas: ['Submit'] }),
    aspects: ASP });
  for (const a of ASP) assert.match(t, new RegExp(`- ${a}: `));
  assert.match(t, /Hook and big idea: in three seconds/);
  assert.match(t, /buzzwords in the headline \["seamless"\]/);
  assert.match(t, /passive calls to action \["Submit"\]/);
  assert.match(t, /not counted \(no layout\)/);
  assert.match(t, /do not recount or dispute/);
  assert.doesNotMatch(t, /- proof: /);
  assert.match(t, /the only source of facts/);
  assert.match(t, /JSON number from 0 to 10, written 6 and not "6"/);
});

test('proof is asked only where the brief holds a real result', () => {
  assert.deepEqual(aspectsAsked('post', []), ASP);
  assert.deepEqual(aspectsAsked('post', ['4.8 on Google']),
    [...ASP.slice(0, 4), 'proof', 'restraint']);
  assert.deepEqual(aspectsAsked('app-screen', ['r']), ['hook', 'brand',
    'copy', 'restraint']);
  assert.deepEqual(aspectsAsked('effect', []), ['brand', 'restraint']);
});

test('an answer with a score missing or out of range is refused', () => {
  assert.equal(parseCd(`\`\`\`json\n${answer(7)}\n\`\`\``, ASP)
    .scores.hook, 7);
  assert.throws(() => parseCd(`ok ${answer(7)}`, ASP), /no JSON/);
  assert.equal(parseCd(answer(0), ASP).scores.hook, 0);
  const bad = JSON.parse(answer(7));
  delete bad.scores.arc;
  assert.throws(() => parseCd(JSON.stringify(bad), ASP), /arc is missing/);
  bad.scores.arc = 11;
  assert.throws(() => parseCd(JSON.stringify(bad), ASP), /arc is missing/);
  bad.scores.arc = null;
  assert.throws(() => parseCd(JSON.stringify(bad), ASP), /arc/);
  assert.throws(() => parseCd('no json', ASP), /no JSON/);
  const flat = JSON.parse(answer(7));
  flat.critique.hook.visual = '';
  assert.throws(() => parseCd(JSON.stringify(flat), ASP), /hook.visual/);
  const nonote = JSON.parse(answer(7));
  delete nonote.notes.art;
  assert.throws(() => parseCd(JSON.stringify(nonote), ASP), /notes.art/);
});

test('three runs give the median of each aspect', () => {
  assert.equal(median([3, 9, 5]), 5);
  const run = (n, yes = false) => parseCd(answer(n, ASP, { template: {
    yes, reason: 'r' } }), ASP);
  const g = aggregateCd([run(9), run(5), run(5)], ASP);
  assert.equal(g.scores.hook, 5);
  // one run calling it a template is not enough; two are
  assert.equal(aggregateCd([run(8, true), run(8), run(8)], ASP)
    .template.yes, false);
  assert.equal(aggregateCd([run(8, true), run(8, true), run(8)], ASP)
    .template.yes, true);
});

const ask = (texts) => async () => ({ text: texts.shift(), costUsd: 0.5 });

test('the verdict counts the faults itself, whatever the judge says',
  async () => {
    const v = await judgeCd({ kind: 'post', lang: 'en', judge: 'seat',
      files: [], ask: ask([answer(9, ASP, { counts: { buzzwords: [] } })]),
      brief: brief(), piece: piece({ headline: 'Seamless tea, empowered',
        ctas: ['Learn more'] }) });
    assert.deepEqual(v.counts.buzzwords, ['seamless', 'empowered']);
    assert.deepEqual(v.counts.passive, ['Learn more']);
    assert.deepEqual(v.math.deductions.map((d) => d.points), [10, 5]);
    // 5 aspects at 9 of 10 over rescaled weights = 90, less 15
    assert.equal(v.math.base, 90);
    assert.equal(v.math.total, 75);
    assert.equal(v.pass, false);
    assert.equal(v.critique.length, 6);
    assert.equal(v.critique.find((c) => c.aspect === 'proof').score, null);
  });

test('the same in Arabic', async () => {
  const v = await judgeCd({ kind: 'post', lang: 'ar', judge: 'seat',
    files: [], ask: ask([answer(9)]), brief: brief(),
    piece: piece({ headline: 'حلول مبتكرة وسلسة', ctas: ['اعرف المزيد'] }) });
  assert.deepEqual(v.counts.buzzwords, ['مبتكرة', 'وسلسة']);
  assert.deepEqual(v.counts.passive, ['اعرف المزيد']);
  assert.equal(v.pass, false);
});

test('a number the brief does not hold fails a piece scored 10', async () => {
  const v = await judgeCd({ kind: 'post', lang: 'en', judge: 'seat',
    files: [], ask: ask([answer(10)]), brief: brief(),
    piece: piece({ copy: ['Loved by 5,000 guests'] }) });
  assert.deepEqual(v.counts.invented, ['5000']);
  assert.equal(v.math.total, 100);
  assert.equal(v.pass, false);
  assert.match(v.math.hardFails[0], /5000 is not in the brief/);
});

test('a headline of eight words fails a piece scored 10', async () => {
  const v = await judgeCd({ kind: 'post', lang: 'en', judge: 'seat',
    files: [], ask: ask([answer(10)]), brief: brief(),
    piece: piece({ headline: 'Fresh mint and brass pots and slow '
      + 'afternoons' }) });
  assert.equal(v.counts.headlineWords, 8);
  assert.equal(v.pass, false);
});

test('a real result makes proof applicable and scored', async () => {
  const aspects = aspectsAsked('post', ['r']);
  const v = await judgeCd({ kind: 'post', lang: 'en', judge: 'seat',
    files: [], ask: ask([answer(9, aspects)]),
    brief: brief({ results: ['Rated 4.8 on Google'] }),
    piece: piece() });
  assert.equal(v.math.rows.length, 6);
  assert.equal(v.math.total, 90);
  assert.equal(v.pass, true);
});

test('a template look takes 15 points', async () => {
  const t = answer(9, ASP, { template: { yes: true, reason: 'stock' } });
  const v = await judgeCd({ kind: 'post', lang: 'en', judge: 'seat',
    files: [], ask: ask([t]), brief: brief(), piece: piece() });
  assert.deepEqual(v.math.deductions.map((d) => d.id), ['template']);
  assert.equal(v.math.total, 75);
});

test('a broken answer is asked again once, then refused', async () => {
  const ok = await judgeCd({ kind: 'post', lang: 'en', judge: 's',
    files: [], ask: ask(['nonsense', answer(9)]), brief: brief(),
    piece: piece() });
  assert.equal(ok.costUsd, 1);
  await assert.rejects(judgeCd({ kind: 'post', lang: 'en', judge: 's',
    files: [], ask: ask(['nonsense', 'again nonsense']), brief: brief(),
    piece: piece() }), /no JSON/);
});

test('a background effect is judged on its look only', async () => {
  const a = ['brand', 'restraint'];
  const v = await judgeCd({ kind: 'effect', lang: 'en', judge: 's',
    files: [], ask: ask([answer(9, a)]), brief: brief(),
    piece: piece({ ctas: [], copy: [] }) });
  assert.deepEqual(v.critique.map((c) => c.aspect), a);
  assert.deepEqual(v.math.rows.map((r) => r.weight), [66.67, 33.33]);
});

test('an app screen has no arc and no proof; weights are rescaled',
  async () => {
    const a = ['hook', 'brand', 'copy', 'restraint'];
    const v = await judgeCd({ kind: 'app-screen', lang: 'en', judge: 's',
      files: [], ask: ask([answer(10, a)]), brief: brief(),
      piece: piece() });
    assert.equal(v.math.base, 100);
    assert.deepEqual(v.critique.map((c) => c.aspect), a);
  });

test('buildCd refuses a verdict the contract does not accept', () => {
  const run = parseCd(answer(9), ASP);
  assert.throws(() => buildCd({ kind: 'post', lang: 'en', judge: '',
    costUsd: 0, piece: piece(), brief: brief(), runs: [run],
    aspects: ASP }));
});

test('focal points come from the capture layout', () => {
  const box = (x, y, w, h) => ({ x, y, w, h });
  const sec = (o) => ({ box: box(0, 0, 1440, 900), heading: '',
    text: '', buttons: [], images: [], ...o });
  const m = (sections) => ({ views: [{ size: 'desktop',
    viewport: { w: 1440, h: 900 }, sections }] });
  const calm = pieceFromCapture(m([sec({ heading: 'Tea', text: 'x',
    buttons: ['Book'], images: [{ box: box(720, 0, 720, 900) }] })]));
  assert.equal(calm.focal.count, 1);
  assert.equal(calm.headline, 'Tea');
  assert.deepEqual(calm.ctas, ['Book']);
  const busy = pieceFromCapture(m([sec({ heading: 'Tea', buttons: ['Go'],
    images: [{ box: box(0, 0, 700, 450) }, { box: box(720, 0, 700, 450) },
      { box: box(0, 450, 700, 450) }] })]));
  assert.equal(busy.focal.count, 3);
  assert.throws(() => pieceFromCapture(m([sec({})])), /no heading/);
});

test('the call needs a kind, a brief, a language and the piece', () => {
  const ok = ['--kind', 'post', '--job', 'j', '--subject', 's', '--lang',
    'en', '--brief', 'b.json', '--out', 'o'];
  assert.throws(() => parseArgs(ok), /--ours pictures and --piece/);
  assert.equal(parseArgs([...ok, '--ours', 'a.jpg', 'b.jpg', '--piece',
    'p.json']).ours.length, 2);
  assert.equal(parseArgs([...ok, '--capture', 'dir']).capture, 'dir');
  assert.throws(() => parseArgs(ok.slice(0, 8)), /--brief is required/);
  assert.throws(() => parseArgs([...ok, '--capture', 'd', '--lang', 'fr']),
    /en or ar/);
});

test('floor-all asks the rubric of every kind it covers', () => {
  const base = ['--kind', 'page', '--job', 'j', '--subject', 's', '--out',
    'o', '--ours', 'a.png'];
  assert.throws(() => allArgs(base), /--brief is required/);
  assert.throws(() => allArgs([...base, '--brief', 'b']), /--piece/);
  const pg = [...base, '--brief', 'b', '--piece', 'p'];
  assert.throws(() => allArgs(pg), /--business and --copy/);
  assert.equal(allArgs([...pg, '--business', 'B', '--copy', 'c']).lang,
    'en');
  const post = ['--kind', 'post', '--job', 'j', '--subject', 's', '--out',
    'o', '--ours', 'a.png', '--brief', 'b', '--piece', 'p'];
  assert.throws(() => allArgs(post), /--business and --copy/);
  assert.equal(allArgs([...post, '--business', 'B', '--copy', 'c'])
    .copy.length, 1);
  // a kind the rubric does not cover is judged as before
  assert.equal(allArgs(['--kind', 'logo', '--job', 'j', '--subject', 's',
    '--out', 'o', '--ours', 'a.png']).kind, 'logo');
});
