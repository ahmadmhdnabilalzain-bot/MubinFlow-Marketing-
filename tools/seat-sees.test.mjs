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
import { seatAsk } from './lib/approval-seats.mjs';
import { barJudge } from './lib/bar-judge.mjs';
import { generate } from './lib/gen-loop.mjs';
import { loopConfig } from './lib/gen-loop-config.mjs';
import { contentOf } from './lib/claude-ask.mjs';
import { assemble, withKnowledge } from './lib/model-door.mjs';
import { VISUAL_ARTIFACTS, adLook, assertSees, filmFrames, logoLook,
  pageShots, pictureFile, socialLook } from './lib/seat-eyes.mjs';

const root = new URL('../', import.meta.url).pathname;
const EYE = path.join(root, 'tools/fixtures/seat-eye.png');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'sees-'));
const eye = () => pictureFile(EYE);
const verdict = JSON.stringify({ verdict: 'approve', reasons: ['ok'] });

test('every approval seat of a visual artifact needs a picture', async () => {
  const seen = [];
  const call = async (q) => { seen.push(q); return { text: verdict,
    model: 'claude-opus-5-5', costUsd: 0 }; };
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
    return { text: verdict, model: 'claude-opus-5-5', costUsd: 0 }; };
  await seatAsk({ root, docOf: () => 'doc', call })({ kind: 'review',
    seat: 'creative-director', artifact: 'seo-audit' });
});

test('the loop review of a visual job sees the draft page', async () => {
  const calls = [];
  const model = async (c) => { calls.push(c);
    return { text: c.step === 'review' ? '{"adjustments":[],"checked":[]}'
      : '<html></html>', model: c.step === 'review' ? 'claude-opus-5-5'
        : 'claude-sonnet-5-5' }; };
  const config = { ...loopConfig(), reviewHold: { held: false } };
  const job = { id: 'j', kind: 'website', service: 'website', task: 't',
    visual: true };
  await assert.rejects(generate(job, { model, config }),
    /carries no picture/);
  calls.length = 0;
  await generate(job, { model, config, look: async () => [eye()] })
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

test('a reel is seen as plate, contact sheet and three frames', () => {
  const d = tmp();
  const film = path.join(d, 'p1.mp4');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i',
    'testsrc=size=270x480:rate=10:duration=2', '-pix_fmt', 'yuv420p', film]);
  const sheet = path.join(d, 'sheet.png');
  fs.copyFileSync(EYE, sheet);
  const files = socialLook({ picture: EYE, film: {}, dir: d,
    facts: { file: film, contactSheet: sheet, lengthMs: 2000 } });
  assert.equal(files.length, 5);
  assert.deepEqual(files.map((f) => f.name).slice(0, 2),
    ['post-picture.png', 'film-contact-sheet.png']);
  assert.equal(filmFrames(film, path.join(d, 'f'), 2000).length, 3);
  assert.equal(socialLook({ picture: EYE, dir: d }).length, 1);
  assert.throws(() => assertSees([], 'x'), /carries none/);
});

test('an ad is seen at its placement size; a kit as its pictures',
  async () => {
    const [a] = await adLook([{ id: 'c1', platform: 'meta', file: EYE,
      size: { w: 1080, h: 1350 } }]);
    assert.equal(a.name, 'c1-meta-1080x1350.png');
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
});
