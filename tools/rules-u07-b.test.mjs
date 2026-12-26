// Ledger build-out unit U07, part two (LEDGER 4mx): 4ek (a client-zero
// hand-over carries no design direction), 4ez (the chain is whole in
// code, and where it is not yet wired the test says so), 4fe (no exam
// material reaches a pack or an eval, so a fix teaches the cause).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
// HANDOVER.md plus its archive (4up moved older sections out).
const readHand = () => read('HANDOVER.md') + '\n'
  + read('docs/history/handover-archive.md');
const tracked = (dir) => execFileSync('git', ['ls-files', '-z', dir],
  { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 }).split('\0')
  .filter((f) => f && fs.existsSync(path.join(ROOT, f)));

// ---- 4ek: the client's hand-over holds no design direction ----
const HAND = 'docs/briefs/site-v3-client';
// The hand-over may fix the palette and the logo; it may not choose
// type, layout, motion or imagery, which are the agency's to design.
const DIRECTION = new RegExp('font-family|font-size|font-weight|@keyframes'
  + '|animation|transition|grid-template|display\\s*:|position\\s*:'
  + '|border-radius|box-shadow|gradient|@font-face', 'i');

/** Problems in a client-zero hand-over (4ek). */
export function handoverProblems(files) {
  const out = [];
  const css = files.filter((f) => f.path.endsWith('.css'));
  if (css.length === 0) out.push('no palette file');
  for (const f of css) {
    if (DIRECTION.test(f.text)) out.push(`${f.path}: design direction`);
    if (!/--[\w-]+:\s*oklch\(/.test(f.text)) {
      out.push(`${f.path}: no colours`);
    }
  }
  const readme = files.find((f) => /README\.md$/.test(f.path));
  const flat = readme ? readme.text.replace(/\s+/g, ' ') : '';
  if (!/Layout, type, imagery, motion and how the palette is used are yours/
    .test(flat)) out.push('README does not leave the design to the agency');
  for (const f of files.filter((x) => /\.(js|json)$/.test(x.path))) {
    if (DIRECTION.test(f.text)) out.push(`${f.path}: design direction`);
  }
  return out;
}

const handover = () => [...tracked(HAND), ...tracked('org/brand')]
  .filter((f) => /\.(css|md|js|json)$/.test(f))
  .map((p) => ({ path: p, text: read(p) }));

test('4ek: the client-zero hand-over fixes brand and facts only', () => {
  assert.deepEqual(handoverProblems(handover()), []);
  const brand = tracked('org/brand/marks');
  assert.ok(brand.length >= 3);
  assert.ok(brand.every((f) => /\.(svg|png)$/.test(f)));
});

test('4ek: a font, a layout or a motion rule in the hand-over is caught',
  () => {
    const base = handover();
    assert.deepEqual(handoverProblems(base), []);
    const plant = (re, add) => base.map((f) => (re.test(f.path)
      ? { ...f, text: `${f.text}\n${add}` } : f));
    assert.match(handoverProblems(plant(/palette\.css$/,
      'body{font-family:Inter}')).join(), /design direction/);
    assert.match(handoverProblems(plant(/palette\.css$/,
      '.a{animation:x 1s}')).join(), /design direction/);
    const gone = base.map((f) => (/README/.test(f.path)
      ? { ...f, text: f.text.replace(/are\s+yours/, 'are fixed') } : f));
    assert.match(handoverProblems(gone).join(), /README/);
  });

// ---- 4ez: steps 11 and 12 and the chain in code; the host wiring ----
// Steps 1 to 10 run as one chain (packages/social-chain), steps 11 and
// 12 are the pay gate and the revision rules (packages/engine); both
// are proven by vitest tests titled 4ez. The chain is not yet called
// by the host; this list shrinks to nothing when it is, and the test
// fails then, so the gap can not be forgotten.
export const NOT_WIRED_INTO_HOST = ['packages/marketing'];

export const wiresChain = (pkgDir) => tracked(`${pkgDir}/src`)
  .some((f) => /\.(ts|mjs)$/.test(f)
    && /marketing-social-chain/.test(read(f)));

test('4ez: the chain, the pay gate and the revisions have their tests',
  () => {
    const want = {
      'packages/social-chain/tests/ez.test.ts': /4ez: runs shop, rivals/,
      'packages/engine/tests/marketing/ez-gate-revisions.test.ts':
        /4ez: a full rework is for at most 25%/,
      'packages/social-chain/tests/chain.test.ts': /4ez step 9/,
    };
    for (const [f, re] of Object.entries(want)) {
      assert.match(read(f), re, f);
    }
    const chain = read('packages/social-chain/src/chain.ts');
    for (const s of ['shop', 'rivals', 'study', 'bars', 'plan', 'spec',
      'cost', 'price']) assert.match(chain, new RegExp(`"${s}"`), s);
    assert.match(read('packages/engine/src/marketing/revisions.ts'),
      /Math\.floor\(Math\.max\(0, pieces\) \/ 4\)/);
  });

test('4ez: the host does not yet call the chain; when it does, '
  + 'empty NOT_WIRED_INTO_HOST', () => {
  for (const pkg of NOT_WIRED_INTO_HOST) {
    assert.equal(wiresChain(pkg), false,
      `${pkg} now calls the chain: remove it from the list`);
  }
});

// ---- 4fe: exam material never reaches a pack or an eval ----
// Each wrong answer is fixed at its cause; the answer is never taught.
// The marks, causes and keys stay in the private exams repository.
const SITTING = new RegExp('mubinflow-exams|causes\\.json|key-corrections'
  + '|results-e\\dr\\d|\\bsit/e\\d|exam [123] (answer|key|item)', 'i');

/** Pack and eval files that name the private sitting material. */
export function sittingLeaks(files) {
  return files.filter((f) => SITTING.test(f.text)).map((f) => f.path);
}

test('4fe: no pack or eval holds sitting, cause or key material', () => {
  const files = [...tracked('skills'), ...tracked('evals')]
    .filter((f) => /\.(md|json|ya?ml|txt)$/.test(f))
    .map((p) => ({ path: p, text: read(p) }));
  assert.ok(files.length > 1000);
  assert.deepEqual(sittingLeaks(files), []);
});

test('4fe: a cause file or a key correction in a pack is caught', () => {
  for (const t of ['see causes.json for this item', 'in results-e2r1/a',
    'key-corrections applied', 'exam 2 answer: B', 'sit/e2-r3']) {
    assert.deepEqual(sittingLeaks([{ path: 'skills/a/x.md', text: t }]),
      ['skills/a/x.md'], t);
  }
  assert.deepEqual(sittingLeaks([{ path: 'a', text: 'ordinary text' }]),
    []);
});

test('4fe: HANDOVER keeps "never copy" and "stated as generic topics"',
  () => {
    const t = readHand().replace(/\s+/g, ' ');
    assert.match(t, /Never copy anything from it/);
    assert.match(t, /fixes are stated as generic topics/);
  });
