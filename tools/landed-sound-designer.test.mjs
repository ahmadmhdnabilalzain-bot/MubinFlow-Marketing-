// Proves the E1R3 sound-designer fixes landed and stay landed.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { nonEmpty } from './lib/non-empty.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const PACK = path.join(ROOT, 'skills/sound-designer');
const flat = (t) => t.replace(/\s+/g, ' ');
const read = (p) => flat(fs.readFileSync(path.join(PACK, p), 'utf8'));
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap(
  (e) => (e.isDirectory() ? walk(path.join(d, e.name))
    : e.name.endsWith('.md') ? [path.join(d, e.name)] : []));
const has = (file, phrase, why) => assert.ok(
  read(file).includes(phrase), `${file} lacks "${phrase}": ${why}`);
const bullet = (name) => {
  const m = read('SKILL.md').match(
    new RegExp(`- \\[${name}\\].*?(?= - \\[|$)`));
  assert.ok(m, `SKILL.md has no Router line for ${name}`);
  return m[0];
};
const routerHas = (name, words) => {
  const b = bullet(name).toLowerCase();
  for (const w of words) {
    assert.ok(b.includes(w.toLowerCase()),
      `SKILL.md Router line "${name}" lacks "${w}"`);
  }
};
const scr = (n) => import(path.join(PACK, 'scripts', n));

test('F1 peak ledger steps, router, example', () => {
  const f = 'playbooks/make-the-sound-pass.md';
  has(f, 'Peak ledger for a gain, a stem sum or a client note',
    'the section is missing');
  has(f, 're-measured after the limit', 'step 5 line');
  has(f, 'worst-case stem sum', 'step 3');
  has(f, 'scripts/peak-ledger.mjs', 'the script is not named');
  has(f, 'examples/peak-ledger-showroom.md', 'no link to the example');
  routerHas('Make the sound-pass',
    ['client loudness note', 'gain', 'peak', 'mono']);
  has('examples/peak-ledger-showroom.md', 'Sharjah', 'example missing');
});

test('F2 sync on the first frame of visible contact', () => {
  const f = 'playbooks/effects-to-picture.md';
  has(f, 'first frame of visible contact', 'step 4');
  has(f, 'motion blur', 'worked example');
  has(f, 'scripts/sync-window.mjs', 'the script is not named');
  routerHas('Effects to picture',
    ['sync', 'hit on a reveal', 'motion blur']);
  has('sources.md', 'BT.1359', 'the thresholds need a source row');
});

test('F3 refresh cadence on a venue screen', () => {
  const f = 'playbooks/broadcaster-spec-intake.md';
  has(f, 'refresh cadence', 'method');
  has(f, '13. ', 'question 13');
  has(f, '14. ', 'question 14');
  has(f, 'scripts/refresh-cadence.mjs', 'the script is not named');
  has(f, 'Dubai', 'worked example');
  has('frameworks/spatial-and-delivery-formats.md', 'refresh cadence',
    'framework section');
  routerHas('Broadcaster and radio spec intake',
    ['LED wall', 'venue screen', 'frame rate', 'conform']);
});

test('F4 music cue sheet and licence tier', () => {
  const f = 'playbooks/music-clearance-request.md';
  has(f, 'music cue sheet', 'method');
  has(f, 'voice-and-effects master', 'the fallback');
  has(f, 'library track licensed online only', 'worked example');
  has('frameworks/music-and-licensing.md', 'licence tier', 'tier detail');
  routerHas('Music clearance request',
    ['cue sheet', 'TV spot', 'licence tier']);
});

test('F5 classify every client point', () => {
  const f = 'playbooks/client-feedback-repair.md';
  has(f, 'Classify every point', 'section');
  has(f, 'Abu Dhabi', 'worked example');
  has('owner-terms.md', 'Classify every point', 'cross-reference');
  routerHas('Client feedback repair', ['classify']);
});

test('every playbook with a new method ends with a hand-in check', () => {
  for (const p of ['make-the-sound-pass', 'effects-to-picture',
    'broadcaster-spec-intake', 'music-clearance-request',
    'client-feedback-repair']) {
    has(`playbooks/${p}.md`, '## Hand-in check', 'hand-in questions');
  }
});

test('stale lines are corrected', () => {
  has('SKILL.md', 'authorised user or the managing director', 'acting');
  has('owner-terms.md', 'two revision rounds', 'term 2');
  has('owner-terms.md', 'refused plainly', 'term 3');
  has('playbooks/client-feedback-repair.md', '48 hours', 'preview window');
  has('playbooks/client-feedback-repair.md', 'silence is approval',
    '4ft');
  has('frameworks/beat-grid-and-sync.md', 'first frame of visible contact',
    'sync rule');
  has('frameworks/pace-and-breath.md', 'first frame of visible contact',
    'sync rule');
  has('frameworks/trailer-and-theatrical-sound.md',
    'first frame of visible contact', 'sync rule');
});

test('stale phrases are gone from every pack file', () => {
  const stale = [/escalate to the owner/i, /the operator decides/i,
    /silence is not approval/i, /revision (line|fee)/i,
    /add us as a partner/i, /invite .{0,40} as admin/i,
    /share your login/i, /\bDMs?\b/, /whatsapp/i, /the client or the owner/i,
    /client's own sign-off/i, /final yes/i, /a frame late is safe/i,
    /frame late reads as (in )?sync/i, /a frame late as in sync/i,
    /frame early (reads )?as (a )?(fault|error)/i];
  for (const file of nonEmpty(walk(PACK))) {
    const text = flat(fs.readFileSync(file, 'utf8'));
    for (const re of stale) {
      assert.ok(!re.test(text),
        `${path.relative(PACK, file)} still has ${re}`);
    }
  }
});

test('peak-ledger: gain', async () => {
  const { gainLedger } = await scr('peak-ledger.mjs');
  assert.deepEqual(gainLedger(-6, 3, -1),
    { after: -3, excess: 0, limiter: false, remix: false });
  assert.deepEqual(gainLedger(-5, 4, -1),
    { after: -1, excess: 0, limiter: false, remix: false });
  assert.deepEqual(gainLedger(-2, 4.5, -1),
    { after: 2.5, excess: 3.5, limiter: true, remix: true });
  assert.equal(gainLedger(-2, 2, -1).remix, false);
});

test('peak-ledger: stem sum', async () => {
  const { stemSum } = await scr('peak-ledger.mjs');
  assert.equal(stemSum([-6, -6]), 0);
  assert.equal(stemSum([-3]), -3);
  assert.equal(stemSum([-12, -12, -12]), -2.5);
});

test('peak-ledger: mono fold', async () => {
  const { foldChange } = await scr('peak-ledger.mjs');
  assert.equal(foldChange(1), 0);
  assert.equal(foldChange(-1), -Infinity);
  assert.equal(foldChange(0.5), -1.2);
  assert.throws(() => foldChange(1.5));
});

test('sync-window', async () => {
  const { syncWindow } = await scr('sync-window.mjs');
  assert.deepEqual(syncWindow(24),
    { frameMs: 41.7, leadFrames: 1.1, lagFrames: 3 });
  assert.deepEqual(syncWindow(30, 50, 100),
    { frameMs: 33.3, leadFrames: 1.5, lagFrames: 3 });
  assert.throws(() => syncWindow(0));
});

test('refresh-cadence', async () => {
  const { cadence, speedChange } = await scr('refresh-cadence.mjs');
  assert.deepEqual(cadence(50, 25),
    { ratio: 2, whole: true, pattern: [2] });
  assert.deepEqual(cadence(60, 24),
    { ratio: 2.5, whole: false, pattern: [2, 3] });
  assert.deepEqual(cadence(60, 50).pattern, [1, 1, 1, 1, 2]);
  assert.deepEqual(cadence(60, 25).pattern, [2, 2, 3, 2, 3]);
  assert.equal(speedChange(25, 24).cents, -70.7);
  assert.equal(speedChange(24, 24).cents, 0);
});
