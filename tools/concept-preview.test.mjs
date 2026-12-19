// Every concept gets a judged visual preview (LEDGER 4qe): a coded page
// of its own, held to the concept's palette, faces, signed facts and
// screens, captured on desktop and phone, judged by the floor gate, and
// shown to the owner only if it passed. The maker, the browser, the
// capture and the judge are fakes: nothing is paid.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import { nextStep } from './lib/brand-source.mjs';
import { previewFaults, loadFaults } from './lib/preview-gates.mjs';
import { previewOne } from './lib/preview-run.mjs';
import { filesOf } from './lib/preview-maker.mjs';
import { serve, probeFonts, findBrowser } from './lib/preview-browser.mjs';
import { writeFonts } from './lib/preview-fonts.mjs';
import {
  goPreviewProblems, previewLines, previewStands,
} from './lib/preview-flow.mjs';
import { conceptFingerprint } from './lib/step-loop.mjs';
import {
  block, concept, facts, page, seams, verdict,
} from './lib/preview-testkit.mjs';

register();
const m = await import('../packages/marketing/src/marketing/index.ts');
const c = await import('../packages/contract/src/index.ts');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'preview-gate-'));
const gates = (html, over = {}) => previewFaults({ concept: concept(),
  files: { 'index.html': html }, dir: tmp(), order: {}, suite: undefined,
  screens: [], m, ...over });

test('4qe: a good page has no fault', () => {
  assert.deepEqual(gates(page()), []);
});

test('4qe: a colour outside the concept\'s palette is a fault', () => {
  for (const css of ['h1{color:#FF0000}', 'p{background:rgb(1,2,3)}',
    'p{border:1px solid white}']) {
    const bad = gates(page({ css }));
    assert.ok(bad.some((f) => /not in the concept's palette/.test(f)),
      css);
  }
  assert.deepEqual(gates(page({ css: 'h1{color:#c9a227;border:1px solid '
    + 'rgba(16,21,28,.5)}' })), []);
});

test('4qe: a face that cannot load is a fault, before and in the '
  + 'browser', () => {
  const first = gates(page({ css: 'h1{font-family:sans-serif}' }));
  assert.ok(first.some((f) => /first family of a rule is a default/
    .test(f)));
  const own = gates(page({ css: '@font-face{font-family:X;src:url(x)}' }));
  assert.ok(own.some((f) => /declares its own @font-face/.test(f)));
  const slow = loadFaults({ families: { Inter: { used: true,
    loaded: false } } }, ['Inter']);
  assert.match(slow[0], /did not load in the browser/);
  assert.match(loadFaults({ families: { Inter: { used: false,
    loaded: false } } }, ['Inter'])[0], /no text of the page uses it/);
  assert.deepEqual(loadFaults({ families: { Inter: { used: true,
    loaded: true } } }, ['Inter']), []);
});

test('4qe: the word AI, a headline not word for word and a page that '
  + 'is not static are faults', () => {
  const ai = gates(page({ body: '<p>Built with AI for you.</p>' }));
  assert.ok(ai.some((f) => /says "AI"/.test(f)));
  assert.equal(gates(page({ body: '<p>Maine and AIM are words.</p>' }))
    .some((f) => /says "AI"/.test(f)), false);
  const head = gates(page().replace('velvet harbour', 'copper'));
  assert.ok(head.some((f) => /headline is not on the page/.test(f)));
  const live = gates(page({ body: '<script>1</script>' }));
  assert.ok(live.some((f) => /page is static/.test(f)));
  const net = gates(page({ css: '@import url(https://x.com/a.css);' }));
  assert.ok(net.some((f) => /loads from the network/.test(f)));
});

test('4qe: the page keeps the concept\'s language and direction', () => {
  const ar = concept({ lookAndFeel: 'Arabic-first, set right to left.' });
  assert.ok(gates(page(), { concept: ar }).some((f) =>
    /leads with Arabic/.test(f)));
  assert.ok(gates(page({ lang: 'ar' }), { concept: ar }).some((f) =>
    /dir="rtl"/.test(f)));
  assert.deepEqual(gates(page({ lang: 'ar', dir: 'rtl' }),
    { concept: ar }), []);
});

test('4qe: a screen that is not the supplied file, byte for byte, is a '
  + 'fault; so is a picture that is not a supplied screen', () => {
  const dir = tmp();
  const src = path.join(dir, 'shot-1.png');
  fs.writeFileSync(src, 'the supplied bytes');
  const screens = [{ id: 'shot-1', file: src, name: 'shot-1.png' }];
  const shown = page({ body: '<img src="screens/shot-1.png" alt="">' });
  fs.mkdirSync(path.join(dir, 'screens'));
  fs.writeFileSync(path.join(dir, 'screens', 'shot-1.png'), 'the supplied '
    + 'bytes');
  assert.deepEqual(gates(shown, { dir, screens }), []);
  fs.writeFileSync(path.join(dir, 'screens', 'shot-1.png'), 'redrawn');
  assert.ok(gates(shown, { dir, screens }).some((f) =>
    /not the supplied file, byte for byte/.test(f)));
  const stock = page({ body: '<img src="hero.jpg" alt="">' });
  assert.ok(gates(stock, { dir, screens }).some((f) =>
    /stock or generated picture is refused/.test(f)));
  const other = page({ body: '<img src="screens/other.png" alt="">' });
  assert.ok(gates(other, { dir, screens }).some((f) =>
    /not a screen this concept names/.test(f)));
});

test('4qe: the maker writes pages only; fonts and screens are code\'s',
  () => {
    const ok = filesOf(`${block('index.html', page())}\n${block('style.css',
      'p{color:#C9A227}')}`);
    assert.deepEqual(Object.keys(ok.files), ['index.html', 'style.css']);
    const bad = filesOf(block('screens/x.png', 'raw'));
    assert.match(bad.faults[0], /not allowed/);
    assert.match(filesOf('no files here').faults[0], /FILE index\.html/);
  });

test('4qe: code writes the faces of the catalogue from files kept in '
  + 'this repository', () => {
  const dir = tmp();
  const got = writeFonts(path.resolve(import.meta.dirname, '..'), dir,
    ['Inter', 'Noto Sans Arabic', 'Nonesuch']);
  assert.deepEqual(got.sort(), ['inter-latin-wght.woff2',
    'noto-sans-arabic-arabic-wght.woff2']);
  const css = fs.readFileSync(path.join(dir, 'fonts.css'), 'utf8');
  assert.match(css, /font-family:"Inter"/);
  assert.doesNotMatch(css, /Nonesuch/);
});

const bad = () => block('index.html', page({ css: 'h1{color:#FF0000}' }));
const good = () => block('index.html', page());
const run = (i, d) => previewOne(concept(), i, d);
const fx = (change = {}) => facts({}, { m, ...change });

test('4qe: a code fault is revised once, then that concept is held '
  + 'with its reasons and never judged', async () => {
  const s = seams({ pages: [bad()] });
  const row = await run(fx(), s.d);
  assert.equal(s.calls.ask, 2);
  assert.equal(s.calls.floor, 0);
  assert.equal(row.outcome, 'held');
  assert.match(row.reasons.join(), /not in the concept's palette/);
  assert.equal(row.desktop, undefined);
  assert.match(s.calls.tasks[1], /not in the concept's palette/);
});

test('4qe: a code fault fixed in the revision goes on to the judge',
  async () => {
    const s = seams({ pages: [bad(), good()] });
    const i = fx();
    const row = await run(i, s.d);
    assert.equal(row.outcome, 'passed');
    assert.equal(s.calls.ask, 2);
    assert.equal(row.rounds, 2);
    assert.ok(fs.existsSync(path.join(i.docs, 'concept-preview',
      'council-1', 'fonts.css')), 'code wrote the faces');
  });

test('4qe: a floor fail revises once with the whole verdict, then a '
  + 'pass stands with its captures and verdict recorded', async () => {
  const s = seams({ pages: [good()], verdicts: [verdict('back'),
    verdict('pass')] });
  const i = fx();
  const row = await run(i, s.d);
  assert.equal(row.outcome, 'passed');
  assert.equal(s.calls.ask, 2);
  assert.equal(s.calls.floor, 2);
  assert.match(s.calls.tasks[1], /floor gate sent the page back/);
  assert.match(s.calls.tasks[1], /"criterion":"type"/);
  for (const k of ['page', 'desktop', 'phone', 'verdict']) {
    assert.ok(fs.existsSync(path.join(i.docs, row[k].replace(
      /^docs\//, ''))), `${k}: ${row[k]}`);
  }
  assert.equal(row.costUsd, Number((0.05 * 2 + 0.2 * 2).toFixed(4)));
});

test('4qe: a second floor fail holds the concept with its reasons; '
  + 'its captures are kept but the row says held', async () => {
  const s = seams({ pages: [good()], verdicts: [verdict('back')] });
  const row = await run(fx(), s.d);
  assert.equal(s.calls.ask, 2);
  assert.equal(row.outcome, 'held');
  assert.match(row.reasons.join(), /fell short of the reference list/);
  assert.ok(row.desktop && row.phone, 'the captures are recorded');
});

test('4qe: a screen missing from the uploads holds the concept before '
  + 'any paid call', async () => {
  const s = seams({ pages: [good()] });
  const row = await previewOne(concept({ screenIds: ['no-such-shot'] }),
    facts(), s.d);
  assert.equal(s.calls.ask, 0);
  assert.equal(row.outcome, 'held');
  assert.match(row.reasons[0], /no file for the screen no-such-shot/);
});

test('4qe: a run that costs more than the order\'s spend rule allows '
  + 'is held', async () => {
  const s = seams({ pages: [good()] });
  const row = await run(fx({ limits: { maxCostMicros: 1000 } }), s.d);
  assert.equal(row.outcome, 'held');
  assert.match(row.reasons.join(), /spend rule/);
});

const chrome = await findBrowser();

test('am-30: the font probe with no browser says so in plain words, '
  + 'and never launches with null', async () => {
  await assert.rejects(probeFonts('http://127.0.0.1:1/', ['Inter'],
    { find: async () => null }),
  /no Chromium found for the font probe \(site-look findChromium\)/);
});

test('4qe: a real browser finds the catalogue faces loaded and one '
  + 'that is named but not used', { skip: !chrome }, async () => {
  const dir = tmp();
  const html = page().replace('</head>',
    '<link rel="stylesheet" href="fonts.css"></head>');
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  writeFonts(path.resolve(import.meta.dirname, '..'), dir, ['Inter']);
  const srv = await serve(dir);
  try {
    const got = await probeFonts(srv.url, ['Inter', 'Roboto Flex']);
    assert.equal(got.families.Inter.loaded, true);
    assert.equal(got.families.Inter.used, true);
    assert.equal(got.families['Roboto Flex'].used, false);
    assert.ok(loadFaults(got, ['Inter', 'Roboto Flex']).length > 0);
  } finally { await srv.close(); }
});

const kept = (n) => Array.from({ length: n }, (_, k) => concept({
  id: `c${k}`, status: 'approved', headline: `Headline ${k}` }));
const orderOf = (job, signed, doc, previewDoc) => ({ job, signed,
  ownerGo: false, brand: { kind: 'existing' }, doc, previewDoc,
  records: [{ artifact: 'council-record' }, { artifact: 'website-concept',
    files: ['concept.json'] }, ...(previewDoc ? [{ artifact:
    'concept-preview', files: ['preview.json'] }] : [])] });
const readFrom = (o) => (f) => (f === 'concept.json' ? o.doc
  : f === 'preview.json' ? o.previewDoc : null);
const textFrom = (o) => (f) => JSON.stringify(readFrom(o)(f));

test('4qe: next gives the preview before the go on our own site and '
  + 'before the pictures on a client job; a changed concept needs a '
  + 'new one', () => {
  const five = kept(5);
  const doc = { body: { landingConcepts: five,
    conceptReview: { awaitingGo: true } } };
  const own = orderOf('agency-only', [], doc);
  const read = readFrom(own);
  assert.equal(nextStep(own, true, read).step, 'concept-preview');
  const fp = conceptFingerprint(five);
  const withPreview = orderOf('agency-only', [], doc,
    { body: { fingerprint: fp, previews: [] } });
  assert.equal(nextStep(withPreview, true, readFrom(withPreview)).step,
    'owner-go');
  const stale = orderOf('agency-only', [], doc, { body: {
    fingerprint: 'old', previews: [] } });
  assert.equal(nextStep(stale, true, readFrom(stale)).step,
    'concept-preview');
  const client = orderOf('client', ['website-concept'], doc);
  assert.equal(nextStep(client, true, readFrom(client)).step,
    'concept-preview');
});

const rows = [{ concept: 'c0', headline: 'Headline 0', outcome: 'passed',
  desktop: 'docs/p/c0/capture/desktop.png',
  phone: 'docs/p/c0/capture/phone.png' },
{ concept: 'c1', headline: 'Headline 1', outcome: 'held',
  desktop: 'docs/p/c1/capture/desktop.png',
  phone: 'docs/p/c1/capture/phone.png',
  reasons: ['it fell short of the reference list on type'] }];

test('4qe: show lists the passed previews with their captures, then '
  + 'the held ones with reasons and no capture', () => {
  const text = previewLines({ body: { previews: rows } }).join('\n');
  assert.match(text, /c0: Headline 0\s+desktop: docs\/p\/c0\/capture\/d/);
  assert.match(text, /Held, not shown:\n\s+c1: Headline 1: it fell short/);
  assert.doesNotMatch(text, /c1\/capture/);
  assert.match(previewLines({ body: { previews: [] } }).join('\n'),
    /none/);
});

test('4qe: go is refused with no preview, with a stale one, and for a '
  + 'concept whose preview did not pass', () => {
  const five = kept(2);
  const doc = { body: { landingConcepts: five } };
  const fp = conceptFingerprint(five);
  const none = orderOf('agency-only', [], doc);
  assert.match(goPreviewProblems(none, doc.body, ['c0'],
    textFrom(none)).join(), /no concept preview stands/);
  const o = orderOf('agency-only', [], doc, { body: { fingerprint: fp,
    previews: rows } });
  assert.equal(previewStands(o, doc.body, textFrom(o)), true);
  assert.deepEqual(goPreviewProblems(o, doc.body, ['c0'], textFrom(o)),
    []);
  assert.match(goPreviewProblems(o, doc.body, ['c1'], textFrom(o))
    .join(), /preview of c1 did not pass/);
  assert.match(goPreviewProblems(o, doc.body, [], textFrom(o)).join(),
    /not every preview passed; name the concepts chosen .*--concept c0/);
});

const GOOGLE_CSS = (name) => ['latin', 'arabic', 'latin-ext'].map((x) =>
  `/* ${x} */\n@font-face {\n  font-family: '${name}';\n  font-style: `
  + `normal;\n  font-weight: 400;\n  src: url(https://fonts.gstatic.com/s/${
    x}.woff2) format('woff2');\n  unicode-range: U+0000-00FF;\n}`)
  .join('\n');

/** A fetch that serves the families in `known`; the rest answer 404. */
const fakeFetch = (known, log = []) => async (url) => {
  log.push(url);
  if (url.includes('fonts.googleapis.com')) {
    const name = decodeURIComponent(/family=([^:&]+)/.exec(url)[1])
      .replace(/\+/g, ' ');
    return known.includes(name) ? { status: 200, body: Buffer.from(
      GOOGLE_CSS(name)) } : { status: 404, body: Buffer.from('') };
  }
  return { status: 200, body: Buffer.from('woff2 bytes') };
};
const own = (name) => block('index.html', page({ css: `h1{font-family:"${
  name}",serif}` }));

test('4qe: a family outside the catalogue is fetched from Google Fonts '
  + 'once, kept in the cache, and passes the font gates', async () => {
  const log = [];
  const s = seams({ pages: [own('Newsreader')] });
  const i = fx();
  const d = { ...s.d, fetchFont: fakeFetch(['Newsreader'], log) };
  const row = await run(i, d);
  assert.equal(row.outcome, 'passed', row.reasons.join());
  const dir = path.join(i.docs, 'concept-preview', 'council-1');
  const css = fs.readFileSync(path.join(dir, 'fonts.css'), 'utf8');
  assert.match(css, /font-family:"Newsreader"/);
  assert.match(css, /fonts\/newsreader-latin-400\.woff2/);
  assert.doesNotMatch(css, /latin-ext/);
  assert.ok(fs.existsSync(path.join(dir, 'fonts',
    'newsreader-arabic-400.woff2')));
  assert.ok(fs.existsSync(path.join(i.docs, 'concept-preview', '_fonts')));
  const before = log.length;
  await previewOne(concept({ id: 'council-2' }), i, d);
  assert.equal(log.length, before, 'the second concept uses the cache');
});

test('4qe: a family Google Fonts does not serve holds the concept '
  + 'with that reason in plain words', async () => {
  const s = seams({ pages: [own('Papyrus')] });
  const row = await run(fx(), { ...s.d, fetchFont: fakeFetch([]) });
  assert.equal(row.outcome, 'held');
  assert.match(row.reasons.join(), /does not serve the family "Papyrus"/);
  assert.equal(s.calls.floor, 0);
});
