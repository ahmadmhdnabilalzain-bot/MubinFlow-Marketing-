// Every concept gets one judged preview image (LEDGER 4qf, 4qg, 4qh):
// the generation specialist's seat writes an image prompt, code holds it
// to the concept before any image call, Nano Banana 3 makes one PNG, and
// the creative director's seat judges it against the reference list and
// the concept. The writer, the image call and the judge are fakes:
// nothing is paid and no network is reached.
import './lib/gate-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import {
  conceptText, promptFaults, writerTask,
} from './lib/preview-prompt.mjs';
import { targetOf } from './lib/preview-prompt.mjs';
import { previewOne } from './lib/preview-run.mjs';
import { preflightOne } from './lib/preview-preflight.mjs';
import { makeImage, wordmarkPng, wordmarkFile } from './lib/preview-image.mjs';
import { preflightAll } from './lib/preview-preflight.mjs';
import {
  signoffPreviewProblems, headlinesOf, lastPrompt, previewLines,
} from './lib/preview-flow.mjs';
import { estimate, readPrices } from './lib/preview-cost.mjs';
import { UsageRefusal } from './lib/usage.mjs';
import {
  PNG, concept, facts, prompt, ROOT, seams, verdict,
} from './lib/preview-testkit.mjs';

register();
const m = await import('../packages/marketing/src/marketing/index.ts');
const faults = (p, over = {}) => promptFaults({ prompt: p,
  concept: concept(), order: {}, suite: undefined, m, limit: 4000,
  ...over });
const run = (s, c = concept(), over = {}) => previewOne(c,
  facts({}, { m, ...over }), s.d);

test('4qf: a good prompt has no fault', () => {
  assert.deepEqual(faults(prompt()), []);
});

test('4qj: each compliance or certification word is a fault, before '
  + 'any image call', () => {
  const words = ['compliant', 'compliance', 'certified', 'certification',
    'certificate', 'accredited', 'accreditation', 'ISO 27001', 'ISO27001',
    'approved by', 'endorsed by', 'ministry', 'regulator', 'regulatory',
    'COMPLIANT'];
  for (const w of words) {
    assert.ok(faults(prompt(`A badge reading ${w} here.`))
      .some((f) => /no claim of compliance/.test(f)), w);
  }
});

test('4qj: "Approved." alone is not a claim, and a good prompt stands',
  () => {
    assert.deepEqual(faults(prompt('A button: Approved.')), []);
    assert.deepEqual(faults(prompt()), []);
  });

test('4qj: the judge is told the image is the first screen only', () => {
  const t = conceptText(concept());
  assert.match(t, /first screen only/);
  assert.match(t, /16:9/);
  assert.match(t, /not a fault/);
});

test('4qg: an Arabic letter in a prompt is a fault, before any image '
  + 'call, then rewritten once, then the concept is held', async () => {
  const arabic = prompt('Headline \u0645\u0631\u062d\u0628\u0627.');
  assert.ok(faults(arabic).some((f) => /Arabic letter/.test(f)));
  const s = seams({ prompts: [arabic] });
  const row = await run(s);
  assert.equal(row.outcome, 'held');
  assert.equal(s.calls.ask, 2, 'written, then rewritten once');
  assert.equal(s.calls.image, 0, 'no image call');
  assert.equal(s.calls.floor, 0);
  assert.match(row.reasons.join(' '), /Arabic/);
  assert.match(s.calls.tasks[1], /Arabic letter/, 'the faults are given');
});

test('4qg: a rewrite that drops the Arabic goes on to the image',
async () => {
  const s = seams({ prompts: [prompt('\u0645'), prompt()] });
  const row = await run(s);
  assert.equal(row.outcome, 'passed');
  assert.equal(s.calls.ask, 2);
  assert.equal(s.calls.image, 1);
});

test('4qf: a prompt with "AI", one missing a palette hex or one over the '
  + 'limit is refused', async () => {
  assert.ok(faults(prompt('Smart AI tools.')).some((f) => /"AI"/.test(f)));
  assert.deepEqual(faults(prompt('Smart tools.')), []);
  const lost = 'A tall page with a hero in #10151C and the headline.';
  assert.ok(faults(lost).some((f) => /#C9A227/.test(f)));
  assert.ok(faults(prompt(), { limit: 50 }).some((f) => /limit is 50/
    .test(f)));
  const s = seams({ prompts: [lost] });
  const row = await run(s);
  assert.equal(row.outcome, 'held');
  assert.equal(s.calls.image, 0);
});

test('4qf: an empty prompt is refused twice and held with its reason',
async () => {
  const s = seams({ prompts: [''] });
  const row = await run(s);
  assert.equal(row.outcome, 'held');
  assert.ok(row.reasons.length > 0);
});

// The title is the one org/ledger-map names; it now remakes twice, in
// plain words (three rounds), as the run's audit asked.
test('4qf: a judge fail remakes once with the whole verdict, then '
  + 'holds', async () => {
  const s = seams({ verdicts: [verdict('back'), verdict('back', 2),
    verdict('held', 3)] });
  const f = facts({}, { m });
  const row = await previewOne(concept(), f, s.d);
  assert.equal(row.outcome, 'held');
  assert.equal(row.rounds, 3);
  assert.equal(s.calls.image, 3);
  assert.equal(s.calls.floor, 3);
  assert.match(s.calls.tasks[1], /fell short of the reference list on type/);
  assert.doesNotMatch(s.calls.tasks[1], /"criterion":"type"/);
  assert.match(row.reasons.join(' '), /fell short .* on type/);
  assert.equal(row.image, undefined, 'a held concept shows no image');
  const dir = path.join(f.docs, 'concept-preview', 'council-1');
  const log = JSON.parse(fs.readFileSync(path.join(dir, 'verdict.json'),
    'utf8'));
  assert.deepEqual(log.map((x) => x.round), [1, 2, 3]);
  const said = fs.readFileSync(path.join(dir, 'prompt.txt'), 'utf8');
  assert.match(said, /=== round 1, attempt 1 ===/);
  assert.match(said, /=== round 2, attempt 1 ===/);
  assert.match(said, /=== round 3, attempt 1 ===/);
});

test('4qf: a fail then a pass is passed after one remake, with the '
  + 'files kept', async () => {
  const s = seams({ verdicts: [verdict('back'), verdict('pass', 2)] });
  const f = facts({}, { m });
  const row = await previewOne(concept(), f, s.d);
  assert.equal(row.outcome, 'passed');
  assert.equal(row.rounds, 2);
  assert.equal(row.image, 'docs/concept-preview/council-1/preview.png');
  assert.ok(fs.readFileSync(path.join(f.docs, 'concept-preview',
    'council-1', 'preview.png')).equals(PNG));
  assert.equal(row.costUsd, Number((2 * (0.05 + 0.07 + 0.2)).toFixed(4)));
  const c = await import('../packages/contract/src/index.ts');
  assert.deepEqual(c.marketingConceptPreviewProblems({ fingerprint: 'f',
    costUsd: 1, previews: [row] }), []);
});

test('4qh: a mismatch the judge marks is a fail with its reason, and '
  + 'the judge is given the concept', async () => {
  const miss = verdict('back', 1, [{ point: 'hero', met: false,
    note: 'a photo hero, not the dark one' }]);
  miss.falls = [];
  const s = seams({ verdicts: [miss, verdict('pass', 2)] });
  const row = await run(s);
  assert.equal(row.outcome, 'passed');
  assert.match(s.calls.tasks[1], /does not match its concept on hero/);
  assert.match(s.calls.judged[0].concept, /Palette: #C9A227 #10151C/);
  assert.match(s.calls.judged[0].concept, /Layout, the header then the hero/);
  const only = seams({ verdicts: [miss] });
  const held = await run(only);
  assert.match(held.reasons.join(' '), /does not match its concept on hero/);
});

test('4qf: the references are the wordmark, then the concept\'s screens',
async () => {
  const shots = fs.mkdtempSync(path.join(os.tmpdir(), 'shots-'));
  fs.writeFileSync(path.join(shots, 'screen-1.png'), PNG);
  fs.writeFileSync(path.join(shots, 'screen-2.png'), PNG);
  const s = seams();
  const f = facts({}, { m, opts: { 'screens-dir': shots } });
  const row = await previewOne(concept({ screenIds: ['screen-1',
    'screen-2'] }), f, s.d);
  assert.equal(row.outcome, 'passed');
  assert.deepEqual(s.calls.refs[0], ['wordmark', 'screen screen-1',
    'screen screen-2']);
  assert.match(s.calls.tasks[0], /Reference images, in order: wordmark/);
  const none = seams();
  const lost = await previewOne(concept({ screenIds: ['screen-9'] }),
    facts({}, { m, opts: { 'screens-dir': shots } }), none.d);
  assert.equal(lost.outcome, 'held');
  assert.match(lost.reasons[0], /no file for the screen screen-9/);
  assert.equal(none.calls.ask, 0);
});

test('4qf: no wordmark file holds the concept before any call', async () => {
  const s = seams();
  const row = await run(s, concept(), { wordmark: undefined });
  assert.equal(row.outcome, 'held');
  assert.match(row.reasons[0], /no wordmark file/);
  assert.equal(s.calls.ask, 0);
});

test('4qf: the writer\'s task holds the concept\'s own pagePicture '
  + 'prompt as the starting draft, and says English only', () => {
  const c = concept();
  const t = writerTask({ concept: c, shared: 's', context: 'c',
    refs: ['wordmark'], limit: 4000, fix: [] });
  assert.ok(t.includes(c.pagePicture.prompt), 'the draft is in the task');
  assert.match(t, /starting draft/);
  assert.match(t, /turn it into the English left-to-right page/);
  assert.match(t, /FIRST SCREEN/);
  assert.match(t, /browser window/);
  assert.match(t, /3D centrepiece/);
  assert.match(t, /no footer/);
  assert.ok(!/from the header to the footer|each next section/.test(t),
    'no longer asks for the footer');
  assert.match(t, /#C9A227 #10151C/);
  const bare = writerTask({ concept: concept({ pagePicture: undefined }),
    shared: 's', context: 'c', refs: [], limit: 4000, fix: ['one fault'] });
  assert.match(bare, /none written/);
  assert.match(bare, /1\. one fault/);
});

test('4qf: the wordmark is the PNG as it is, or the SVG rasterised; '
  + 'other files are refused', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wm-'));
  const png = path.join(dir, 'a.png');
  const svg = path.join(dir, 'mubinflow-wordmark-ink.svg');
  fs.writeFileSync(png, PNG);
  fs.writeFileSync(svg, '<svg xmlns="http://www.w3.org/2000/svg"/>');
  assert.ok((await wordmarkPng(png)).equals(PNG));
  const got = await wordmarkPng(svg, { rasterise: async () => PNG });
  assert.ok(got.equals(PNG));
  fs.writeFileSync(path.join(dir, 'x.txt'), 'x');
  await assert.rejects(wordmarkPng(path.join(dir, 'x.txt')),
    /neither a PNG nor an SVG/);
  assert.equal(wordmarkFile({}, { 'screens-dir': dir }), svg);
  assert.equal(wordmarkFile({}, { 'screens-dir': os.tmpdir() }), undefined);
});

function brand() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'brand-'));
  for (const n of ['ink', 'paper']) fs.writeFileSync(path.join(dir,
    `mubinflow-wordmark-${n}.svg`),
  '<svg xmlns="http://www.w3.org/2000/svg"/>');
  return dir;
}

test('4qf: a concept naming the paper mark gets the paper mark, from '
  + '--brand-dir; one naming none gets the supplied wordmark', () => {
  const dir = brand();
  const o = { 'brand-dir': dir };
  const paper = wordmarkFile({}, o, { logo: 'mubinflow-wordmark-paper.svg' });
  assert.equal(path.basename(paper), 'mubinflow-wordmark-paper.svg');
  assert.equal(path.basename(wordmarkFile({}, o, {})),
    'mubinflow-wordmark-ink.svg');
  const r = preflightOne(concept({ logo: 'mubinflow-wordmark-paper.svg' }),
    facts({}, { wordmark: undefined, wordmarkOf: (c) => wordmarkFile({}, o, c),
      opts: { ...o, 'screens-dir': fs.mkdtempSync(path.join(os.tmpdir(),
        'sc-')) } }));
  assert.equal(r.logo, 'mubinflow-wordmark-paper.svg');
});

test('4qf: a concept naming a missing mark is held at preflight, never '
  + 'given another mark', () => {
  const dir = brand();
  const o = { 'brand-dir': dir };
  const c = concept({ logo: 'mubinflow-wordmark-gold.svg' });
  assert.equal(wordmarkFile({}, o, c), undefined);
  const r = preflightOne(c, facts({}, { wordmark: undefined,
    wordmarkOf: (x) => wordmarkFile({}, o, x), opts: o }));
  assert.ok(r.reasons.some((x) => /mubinflow-wordmark-gold\.svg/.test(x)));
  assert.equal(r.logo, '');
});

test('4qf: the image call is the typed fal edit, 16:9 at 2K, with the '
  + 'references as data addresses, through the metered seam', async () => {
  const seen = [];
  const got = await makeImage({ place: 'preview-test/1', prompt: prompt(),
    refs: [{ label: 'wordmark', bytes: PNG },
      { label: 'screen a', bytes: PNG }] }, {
    check: { notes: [], sections: [] },
    run: async (ctx, op) => {
      seen.push({ ctx, op });
      return { ok: true, files: [PNG], id: 'x', cost: op.cost,
        uploads: op.uploads };
    } });
  assert.equal(seen[0].op.endpoint, 'google/nano-banana-3/edit');
  assert.equal(seen[0].op.body.aspect_ratio, '16:9');
  assert.equal(seen[0].op.body.resolution, '2K');
  assert.equal(seen[0].op.body.image_urls.length, 2);
  assert.match(seen[0].op.body.image_urls[0], /^data:image\/png;base64,/);
  assert.equal(seen[0].ctx.key, 'x');
  assert.equal(typeof seen[0].ctx.http, 'function');
  assert.ok(got.png.equals(PNG));
  assert.ok(got.costUsd > 0);
  await assert.rejects(makeImage({ place: 'preview-test/2', prompt: 'x',
    refs: [{ label: 'bad', bytes: Buffer.from('not a picture') }] },
  { check: { notes: [],
    sections: [] } }), /reference refused/);
});

test('4qf: show lists the PNG, the English headline and the Arabic '
  + 'headlines as text; held concepts have no image', () => {
  const both = { id: 'a', headline: 'Rooms that feel settled \u0645\u0631'
    + '\u062d\u0628\u0627', message: '\u0645\u0633\u0627\u0621 \u062c\u0645'
    + '\u064a\u0644', leadBelief: 'Plain English.' };
  assert.deepEqual(headlinesOf(both), { english: 'Rooms that feel '
    + 'settled', arabic: ['\u0645\u0631\u062d\u0628\u0627',
    '\u0645\u0633\u0627\u0621 \u062c\u0645\u064a\u0644'] });
  const lines = previewLines({ body: { previews: [{ concept: 'a',
    headline: both.headline, outcome: 'passed', image:
      'docs/concept-preview/a/preview.png', reasons: [] }, { concept: 'b',
    headline: 'Held one', outcome: 'held', reasons: ['too small'] }] } },
  [both, { id: 'b', headline: 'Held one' }]).join('\n');
  assert.match(lines, /a: Rooms that feel settled/);
  assert.match(lines, /image: docs\/concept-preview\/a\/preview\.png/);
  assert.match(lines, /Arabic headlines: \u0645\u0631\u062d\u0628\u0627 \|/);
  assert.match(lines, /Held, not shown:\n {2}b: Held one: too small/);
  assert.doesNotMatch(lines, /preview\.png[^]*b\//);
  assert.equal(lastPrompt('=== round 1, attempt 1 ===\none\n\n=== round 2, '
    + 'attempt 1 ===\ntwo\n'), 'two');
});

test('4qf: runFalOp runs from a tool with the gateway context: submit, '
  + 'status, result, file, as one metered path', async () => {
  const FAL = 'https://queue.fal.run';
  const FILE = 'https://v3b.fal.media/files/out/0.png';
  const reply = (status, body, headers = {}) => ({ status, headers:
    { 'content-type': 'application/json', ...headers }, body: body });
  const j = (o) => new TextEncoder().encode(JSON.stringify(o));
  const seen = [];
  const http = async (r) => {
    seen.push(r);
    if (r.method === 'POST') return reply(200, j({ status: 'IN_QUEUE',
      request_id: 'r-1', status_url: `${FAL}/requests/r-1/status`,
      response_url: `${FAL}/requests/r-1`, cancel_url:
      `${FAL}/requests/r-1/cancel` }));
    if (r.url.endsWith('/status')) return reply(200, j({
      status: 'COMPLETED' }));
    if (r.url === `${FAL}/requests/r-1`) return reply(200, j({
      images: [{ url: FILE }] }));
    return { status: 200, headers: {}, body: new Uint8Array(PNG) };
  };
  const got = await makeImage({ place: 'preview-test/3', planId: 'plan-1',
    prompt: prompt(), refs: [{ label:
    'wordmark', bytes: PNG }] }, { http, check: { notes: [], sections: [] } });
  assert.ok(got.png.equals(PNG));
  const post = seen.filter((x) => x.method === 'POST');
  assert.equal(post.length, 1, 'one submit');
  assert.equal(post[0].url, `${FAL}/google/nano-banana-3/edit`);
  assert.equal(JSON.parse(post[0].body).aspect_ratio, '16:9');
  assert.equal(post[0].headers.authorization, 'Key x');
});

test('4qf: the sign-off is refused while no preview stands', () => {
  const body = { landingConcepts: [{ ...concept(), status: 'approved' }] };
  assert.match(signoffPreviewProblems({ records: [] }, body)[0],
    /no concept preview stands/);
});

test('4qf: the cost line prices the writer, the image and the judge '
  + 'from the price table, and the worst case of five', () => {
  const e = estimate(readPrices(path.join(ROOT, 'tools', 'lib',
    'usage-prices.json')), { writer: 'claude-opus-5-5', judge:
    'claude-opus-5-5', n: 5 });
  assert.ok(e.writer > 0 && e.image > 0 && e.judge > 0);
  assert.equal(e.worst, 5 * e.perConcept);
  assert.equal(e.perConcept, 2 * (2 * (e.writer + e.reading) + e.image
    + e.judge));
  assert.ok(conceptText(concept()).includes('#C9A227'));
});

// am-28, am-29, am-30 were faults of the coded page's font code and its
// browser probe; both left the step with the coded page (LEDGER 4qf).
// The one browser use that remains is the wordmark's rasterising, which
// finds Chromium by site-look's finder alone (am-30).
test('am-28: the preview step holds no font code: no module guesses '
  + 'family names, and no preview file fetches a face', () => {
  for (const f of ['preview-fonts', 'preview-families', 'preview-google',
    'preview-html', 'preview-maker', 'preview-browser', 'preview-gates']) {
    assert.ok(!fs.existsSync(path.join(ROOT, 'tools', 'lib', `${f}.mjs`)),
      f);
  }
});

test('am-29: no weight is read from a type line: the image prompt '
  + 'carries the concept\'s type as words, never as a number to fetch',
() => {
  const t = writerTask({ concept: concept({ type: { families: 'Inter 96/100',
    scale: '1.25' } }), shared: 's', context: 'c', refs: [], limit: 4000,
  fix: [] });
  assert.match(t, /described as letterforms/);
  assert.ok(!/font-weight|@font-face|fonts\.css/.test(t));
});

test('am-30: the wordmark is rasterised through site-look\'s one '
  + 'Chromium finder, and says plainly when there is none', async () => {
  const src = fs.readFileSync(path.join(ROOT, 'tools', 'lib',
    'preview-image.mjs'), 'utf8');
  assert.match(src, /findChromium/);
  assert.match(src, /no Chromium found/);
  assert.doesNotMatch(src, /google-chrome|chromium-browser|\/usr\/bin/);
});

test('am-33: a call the gateway refused is held as "usage refused", '
  + 'never as a submit that went out', async () => {
  const http = async () => { throw new UsageRefusal('job INT-x: its order '
    + 'file holds no cap (order-file/cap.json)'); };
  await assert.rejects(makeImage({ place: 'preview-test/4', planId: 'plan-1',
    prompt: prompt(), refs: [{ label: 'w',
    bytes: PNG }] }, { check: { notes: [], sections: [] }, http }),
  (e) => /usage refused: job INT-x: its order file holds no cap/
    .test(e.message) && /nothing was sent/.test(e.message)
    && !/submit went out/.test(e.message));
  const lost = async () => { throw new Error('socket hang up'); };
  await assert.rejects(makeImage({ place: 'preview-test/5', planId: 'plan-1',
    prompt: prompt(), refs: [{ label: 'w',
    bytes: PNG }] }, { check: { notes: [], sections: [] }, http: lost }),
  /the submit went out and no answer came/);
});

test('am-34: the estimate prices the writer on the real task, its '
  + 'characters / 4 as input tokens, at the writer model\'s row', () => {
  const table = readPrices(path.join(ROOT, 'tools', 'lib',
    'usage-prices.json'));
  const base = { writer: 'claude-opus-5-5', judge: 'claude-opus-5-5' };
  const small = estimate(table, { ...base, writerChars: 4000 });
  const big = estimate(table, { ...base, writerChars: 80000 });
  const r = table.rows;
  assert.equal(small.writer, (r['anthropic/claude-opus-5-5:in'].micros
    * 1000 + r['anthropic/claude-opus-5-5:out'].micros * 1500) / 1e6);
  assert.ok(big.writer > small.writer);
  assert.equal(big.worst, 5 * 2 * (2 * (big.writer + big.reading)
    + big.image + big.judge));
});

test('am-37: the writer is asked for 90% of the limit, the gate keeps '
  + 'the limit, and a length refusal says how much to cut', () => {
  const t = writerTask({ concept: concept(), shared: 's', context: 'c',
    refs: [], limit: 4000, fix: [] });
  assert.equal(targetOf(4000), 3600);
  assert.match(t, /within 3600 characters/);
  assert.deepEqual(faults('x'.repeat(4000)).filter((f) => /limit is/
    .test(f)), []);
  const over = faults(prompt('y'.repeat(4100))).find((f) => /limit is/
    .test(f));
  assert.match(over, /the limit is 4000: cut at least \d+ characters/);
  const n = Number(/cut at least (\d+)/.exec(over)[1]);
  assert.equal(prompt('y'.repeat(4100)).length - n, 3600);
});

test('am-38: the preflight prints the capture path and holds the '
  + 'concept when the floor capture of a local page fails', async () => {
  const lines = [];
  const log = console.log;
  console.log = (...a) => lines.push(a.join(' '));
  const i = facts({}, { wordmark: undefined, opts: { 'screens-dir':
    fs.mkdtempSync(path.join(os.tmpdir(), 'sc-')) } });
  try {
    await preflightAll([concept()], i, async () => []);
    await preflightAll([concept()], i, async () => ['the floor capture '
      + 'path failed on a local page (am-38): ReferenceError: __name22']);
  } finally { console.log = log; }
  assert.ok(lines.includes('  capture path: ok'));
  assert.ok(lines.some((l) => /capture path: the floor capture path/
    .test(l)));
  assert.ok(lines.some((l) => /^ {2}\S+: .*__name22/.test(l)));
});
