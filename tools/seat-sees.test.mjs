// Every reviewer and judge of a visual sees its pixels (fix-seat-sees;
// LEDGER 4vc, 4ut): a seat call that carries no picture of the piece
// it judges fails, and the pictures never touch the cached prefix.
import './lib/open-hold-for-tests.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { describeFilm } from './lib/motion-gemini.mjs';
import { hashOf, longestGap, sheetParts, wordFloor, wordsOf }
  from './lib/motion-notes.mjs';
import { seatFacts } from './lib/social-film.mjs';
import { orderLook } from './lib/order-look.mjs';
import { measureVideo } from './lib/motion-measure.mjs';
import { seatAsk } from './lib/approval-seats.mjs';
import { barJudge } from './lib/bar-judge.mjs';
import { scratchFolder } from './lib/scratch-folder.mjs';
import { generate } from './lib/gen-loop.mjs';
import { loopConfig } from './lib/gen-loop-config.mjs';
import { contentOf } from './lib/claude-ask.mjs';
import { assemble, withKnowledge } from './lib/model-door.mjs';
import * as eyes from './lib/seat-eyes.mjs';
import { VISUAL_ARTIFACTS, adLook, asImages, assertSees, filmFacts,
  logoLook, pageShots, pictureFile, socialLook } from './lib/seat-eyes.mjs';

const root = new URL('../', import.meta.url).pathname;
const EYE = path.join(root, 'tools/fixtures/seat-eye.png');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'sees-'));
const eye = () => pictureFile(EYE);
const verdict = JSON.stringify({ verdict: 'approve', reasons: ['ok'] });

test('every approval seat of a visual artifact needs a picture', async () => {
  const seen = [];
  const call = async (q) => { seen.push(q); return { text: verdict,
    model: 'claude-opus-5-6', costUsd: 0 }; };
  const base = { root, docOf: () => 'doc', call };
  for (const artifact of Object.keys(VISUAL_ARTIFACTS)) {
    const i = { kind: 'review', seat: 'creative-director', artifact };
    await assert.rejects(seatAsk(base)(i), /carries none/, artifact);
    await assert.rejects(seatAsk({ ...base, look: async () => [] })(i),
      /carries none/, artifact);
    await seatAsk({ ...base, look: async () => [eye()] })(i);
    assert.equal(seen.at(-1).files.length, 1, artifact);
    assert.doesNotMatch(seen.at(-1).system, /base64|\.png/);
  }
});

test('a seat of a text artifact is not asked for a picture', async () => {
  const call = async (q) => { assert.equal(q.files, undefined);
    return { text: verdict, model: 'claude-opus-5-6', costUsd: 0 }; };
  await seatAsk({ root, docOf: () => 'doc', call })({ kind: 'review',
    seat: 'creative-director', artifact: 'seo-audit' });
});

test('the loop review of a visual job sees the draft page', async () => {
  const calls = [];
  const model = async (c) => { calls.push(c);
    return { text: c.step === 'review' ? '{"adjustments":[],"checked":[]}'
      : '<html></html>', model: c.step === 'review' ? 'claude-opus-5-6'
        : 'claude-sonnet-5-6' }; };
  const config = { ...loopConfig(), reviewHold: { held: false } };
  const job = { id: 'j', kind: 'website', service: 'website', task: 't',
    visual: true };
  const folder = scratchFolder();
  await assert.rejects(generate(job, { model, config, folder }),
    /carries no picture/);
  calls.length = 0;
  await generate(job, { model, config, folder: scratchFolder(),
    look: async () => [eye()] })
    .catch(() => {});
  const review = calls.find((c) => c.step === 'review');
  assert.equal(review.files.length, 1);
  assert.deepEqual(calls.filter((c) => c.step !== 'review')
    .map((c) => c.files), calls.filter((c) => c.step !== 'review')
    .map(() => []));
});

test('the bar judge of a visual piece sees each concept, blind', async () => {
  const sets = { ours: ['a'], fresh: ['b'] };
  const asked = [];
  const ask = async (q) => { asked.push(q); const k = q.task.match(
    /### ([A-Z]\d)/g).map((x) => x.slice(4));
  return { text: JSON.stringify({ setRanks: ['A', 'B'],
    conceptRanks: k, reasons: {} }), costUsd: 0 }; };
  const d = { ensure: async () => {}, ask };
  const run = (extra) => barJudge({ sets, seed: 's', vision: 'v',
    visual: true, ...extra }, d);
  await assert.rejects(run({}), /carries none/);
  await assert.rejects(run({ pictures: { ours: [[eye()]] } }),
    /carries none/);
  const pictures = { ours: [[eye()]], fresh: [[eye()]] };
  await run({ pictures });
  assert.deepEqual(asked.at(-1).files.map((f) => f.name).sort(),
    ['A1-1.png', 'B1-1.png']);
  assert.ok(asked.at(-1).files.every((f) => !/ours|fresh/.test(f.name)));
  assert.doesNotMatch(asked.at(-1).system, /A1-1|\.png/);
});

test('the page is seen at 390 and 1440, fold and full', async () => {
  const d = tmp();
  fs.writeFileSync(path.join(d, 'p.html'), '<body style="margin:0">'
    + '<div style="height:3000px;background:#c78">x</div>');
  const s = await pageShots(path.join(d, 'p.html'), d);
  assert.deepEqual(s.map((f) => f.name), ['page-390-fold.png',
    'page-390-full.png', 'page-1440-fold.png', 'page-1440-full.png']);
  assert.ok(s.every((f) => f.bytes.length > 100 && f.type === 'image/png'));
  assert.ok(s[1].bytes.length !== s[0].bytes.length);
});

test('a long page is seen to its last pixel, in pieces', async () => {
  const d = tmp();
  fs.writeFileSync(path.join(d, 'p.html'), '<body style="margin:0">'
    + '<div style="height:12900px;background:#c78"></div>'
    + '<div style="height:100px;background:#00f"></div>');
  const s = await pageShots(path.join(d, 'p.html'), d);
  assert.deepEqual(s.slice(0, 4).map((f) => f.name), ['page-390-fold.png',
    'page-390-full.png', 'page-390-full-2.png', 'page-390-full-3.png']);
  const high = (f) => f.bytes.readUInt32BE(20);
  assert.deepEqual(s.slice(1, 4).map(high), [6000, 6000, 1000]);
  assert.deepEqual(eyes.piecesOf(0), [{ y: 0, height: 0 }]);
});

test('a picture the browser would not give is taken once more', async () => {
  const d = tmp();
  let n = 0;
  const browser = (why) => async () => {
    n += 1;
    const bad = n === 1 || why !== 'Unable to capture screenshot';
    return { close: async () => {}, newPage: async () => ({
      goto: async () => {}, evaluate: async () => 500,
      close: async () => {}, screenshot: async ({ path: f }) => {
        if (bad) throw new Error(why);
        fs.copyFileSync(EYE, f);
      } }) };
  };
  const s = await pageShots('p.html', d,
    browser('Unable to capture screenshot'));
  assert.equal(s.length, 4);
  assert.equal(n, 3);
  n = 0;
  await assert.rejects(pageShots('p.html', d, browser('page crashed')),
    /page crashed/);
  assert.equal(n, 1);
});

const FILM = (d) => {
  const f = path.join(d, 'p1.mp4');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i',
    'testsrc=size=270x480:rate=10:duration=2', '-pix_fmt', 'yuv420p', f]);
  return f;
};
// a description that meets 4os for the measured film (a fake model)
const answerFor = (m) => {
  const words = (n) => Array(n).fill('moves').join(' ');
  const per = Math.ceil(wordFloor(m.durationS) / 6);
  const steps = Math.ceil(m.durationS);
  return { timeline: Array.from({ length: steps }, (_, i) => ({
    start: i, end: Math.min(m.durationS, i + 1), what: words(per),
    direction: 'left', speed: 'steady', easing: 'soft', smooth: true })),
  sections: Object.fromEntries(['hook', 'shots', 'captions', 'transitions',
    'effects', 'sfx', 'music', 'voiceover', 'colour', 'typography',
    'pacing', 'branding', 'cta', 'endingLoop'].map((k) => [k,
    k === 'typography' ? `overlay ${words(40)}`
      : k === 'music' ? `none measured ${words(40)}` : words(40)])),
  archetypes: [{ kind: 'motion-graphics', from: 0, to: m.durationS }],
  sheet: Object.fromEntries(sheetParts([{ kind: 'motion-graphics' }])
    .filter((p) => p.key).map((p) => [p.key, `#112233 ${words(30)}`])),
  arabicCaptions: [] };
};

test('a film is judged from its description: no frame or contact '
  + 'sheet reaches the seat', async () => {
  const d = tmp();
  const sheet = path.join(d, 'p1-sheet.png');
  fs.copyFileSync(EYE, sheet);
  const files = socialLook({ picture: EYE });
  assert.deepEqual(files.map((f) => f.name), ['post-picture.png']);
  assert.equal('filmFrames' in eyes, false);
  assert.throws(() => asImages([...files, pictureFile(sheet)]),
    /never frames or a contact sheet/);
  assert.throws(() => asImages([pictureFile(EYE, 'frame-1.png')]),
    /never frames/);
  const facts = filmFacts({ file: 'p1.mp4', lengthMs: 2000,
    contactSheet: sheet, frameTimesMs: [0, 100] }, 'the film shows x');
  assert.deepEqual(Object.keys(facts).sort(), ['description', 'file',
    'lengthMs']);
  assert.throws(() => filmFacts({ file: 'p1.mp4', lengthMs: 2000 }, ''),
    /carries none/);
  assert.deepEqual(filmFacts({ error: 'no' }, ''), { error: 'no' });
  const order = { records: [{ artifact: 'website-build',
    files: [FILM(d), EYE] }] };
  const look = await orderLook(order, 'website-build');
  assert.deepEqual(look.map((f) => f.name), ['seat-eye.png']);
});

test('the description of a film meets 4os, is made once and filed '
  + 'beside it, and every seat reuses it', async () => {
  const d = tmp();
  const film = FILM(d);
  const m = measureVideo(film);
  let asks = 0;
  const askFn = async () => { asks++; return { answer: answerFor(m),
    model: 'gemini-test' }; };
  const first = await describeFilm(film, { askFn, usage: {}, root: d });
  assert.equal(first.made, true);
  assert.equal(asks, 1);
  assert.ok(wordsOf(first.note) >= wordFloor(m.durationS));
  assert.ok(longestGap(first.note.timeline, m.durationS) <= 2);
  assert.equal(first.note.sha256, hashOf(new Uint8Array(
    fs.readFileSync(film))));
  assert.equal(fs.readFileSync(`${film}.description.txt`, 'utf8'),
    first.text);
  assert.match(first.text, /Measured by code \(true\)/);
  // the creative director, the approval seat and a second look: one ask
  const seats = await Promise.all([1, 2, 3].map(() => seatFacts(d,
    { file: 'p1.mp4', lengthMs: 2000 }, (f) => describeFilm(f,
      { askFn, usage: {}, root: d }))));
  assert.equal(asks, 1);
  assert.ok(seats.every((s) => s.description === first.text));
  assert.ok(seats.every((s) => !('contactSheet' in s)));
  // a description below the floor is refused, never filed or used
  const full = answerFor(m);
  const short = { ...full, timeline: [{ start: 0, end: 2, what: 'x',
    direction: 'x', speed: 'x', easing: 'x', smooth: true }],
  sections: { ...Object.fromEntries(Object.keys(full.sections).map((k) =>
    [k, 'seen'])), typography: 'overlay', music: 'measured tempo' },
  sheet: Object.fromEntries(Object.keys(full.sheet).map((k) =>
    [k, '#112233 x'])) };
  const d2 = tmp();
  await assert.rejects(describeFilm(FILM(d2), { usage: {}, root: d2,
    askFn: async () => ({ answer: short, model: 'g' }) }),
  /fell short/);
  assert.equal(fs.existsSync(`${path.join(d2, 'p1.mp4')}.description.txt`),
    false);
});

test('an ad is seen at its placement size; a kit as its pictures',
  async () => {
    const { files: [a], films } = await adLook([{ id: 'c1',
      platform: 'meta', picture: { kind: 'still', file: EYE },
      size: { w: 1080, h: 1350 } }, { id: 'c2', platform: 'tiktok',
      picture: { kind: 'video', description: 'A film about bread.' } }]);
    assert.equal(a.name, 'c1-meta-1080x1350.png');
    assert.deepEqual(films, [{ name: 'c2-tiktok.txt',
      text: 'A film about bread.' }]);
    await assert.rejects(adLook([{ id: 'c3', platform: 'meta' }]),
      /no picture/);
    const kit = tmp();
    fs.mkdirSync(path.join(kit, 'logo'));
    fs.mkdirSync(path.join(kit, 'cards'));
    fs.copyFileSync(EYE, path.join(kit, 'logo', 'lockup.png'));
    fs.copyFileSync(EYE, path.join(kit, 'cards', 'card.png'));
    const l = await logoLook(kit);
    assert.deepEqual(l.map((f) => f.name), ['logo-lockup.png',
      'cards-card.png']);
  });

test('pictures ride in the message; the cached prefix is the same for '
  + 'maker, reviewer and judge', () => {
  const k = (role) => assemble(role, undefined, { service:
    'social-content', query: 'q' });
  assert.equal(k('creative-director').prefix, k('judge').prefix);
  assert.equal(k('copywriter').prefix, k('judge').prefix);
  const c = contentOf('task', [eye()]);
  assert.ok(c.some((b) => b.type === 'image'));
  const sys = withKnowledge('S', k('judge'));
  assert.ok(!sys.includes(c.find((b) => b.type === 'image').source.data));
  // a film's description rides in the message, never in the prefix
  const before = k('creative-director').prefix;
  const text = 'DESCRIPTION-OF-A-FILM '.repeat(20);
  assert.ok(!before.includes('DESCRIPTION-OF-A-FILM'));
  assert.ok(contentOf(text, [eye()]).some((b) => b.text === text));
  assert.equal(k('creative-director').prefix, before);
});
