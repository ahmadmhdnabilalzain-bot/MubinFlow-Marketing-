// Every writer of an order, talk or row file writes it under the file's
// lock (order-file.mjs keepOrder, hand-edit.mjs writeOrderFile, or inside
// withFile). This walks the code for a bare write that names one.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const TOOLS = path.dirname(fileURLToPath(import.meta.url));
const SKIP = /\.test\.|talk-probes|testkit|fixture|node_modules|\/tests\//;
const NAMES = new RegExp('\\border\\b|orderFile|ctx\\.file\\b|a\\.order\\b|'
  + '\\bapprovals\\b|\\btalks?\\b|held\\.json|\\brows\\b', 'i');

/** Bare writes that name one and write none: a report, a record beside an
 * order, or a file this same run has just made. By file, how many. */
const NOT_A_WRITE_OF_ONE = {
  'door-ab.mjs': [1, 'a new job folder of its own run'],
  'effects-measure.mjs': [1, 'a measurement report'],
  'exam-floors.mjs': [1, 'a report'],
  'hx-blank.mjs': [1, 'a report'],
  'interface-rows.mjs': [1, 'the register rows'],
  'lib/app-look/build.mjs': [1, 'a style part of the build'],
  'lib/app-look/checks.mjs': [1, 'the checks record beside the order'],
  'lib/app-look/directions.mjs': [1, 'the directions record'],
  'lib/app-look/read.mjs': [1, 'the faults list'],
  'lib/concept-sign.mjs': [1, 'the sign-off record'],
  'lib/copy-pages-command.mjs': [1, 'the pages file'],
  'lib/judge-held.mjs': [2, 'a new folder for one judging'],
  'lib/logo-run.mjs': [1, 'a new order of its own run'],
  'lib/make-preview.mjs': [1, 'the verdict file'],
  'lib/media-talk.mjs': [1, 'the review file\'s last line'],
  'lib/make-signoff.mjs': [1, 'a waiting document'],
  'lib/screen-choice-command.mjs': [1, 'the screen record'],
  'lib/site-build/step.mjs': [1, 'the shots list'],
  'lib/site-build-standin.mjs': [1, 'a stand-in of a test run'],
  'lib/site-return.mjs': [1, 'a waiting document'],
  'lib/social-arabic.mjs': [1, 'the Arabic lines held'],
  'live/limits-proof.mjs': [1, 'a transcript'],
  'logo-live-run.mjs': [1, 'a new order of its own run'],
  'pages-gone.mjs': [1, 'a report'],
  'props-3d.mjs': [1, 'the library page'],
  'render-concepts-written.mjs': [1, 'a rendered page'],
  'rival-gaps-seed.mjs': [1, 'the seed rows'],
  'rule-reach.mjs': [1, 'a report'],
  'social-3d-live.mjs': [1, 'the run record'],
  'social-design-live.mjs': [1, 'the run record'],
  'social-film-live.mjs': [1, 'the run record'],
  'social-order-live.mjs': [1, 'a new order of its own run'],
  'social-video-live.mjs': [1, 'the run record'],
  'sound-library.mjs': [2, 'the sound catalogue'],
  'walk-live.mjs': [1, 'a new order of its own run'],
};

const code = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => {
    const p = path.join(dir, e.name);
    if (SKIP.test(p)) return [];
    if (e.isDirectory()) return code(p);
    return /\.(mjs|ts)$/.test(p) ? [p] : [];
  });

/** Where the call opening before `from` closes. */
function closes(text, from) {
  let i = from;
  for (let depth = 1; i < text.length && depth; i += 1) {
    depth += { '(': 1, ')': -1 }[text[i]] ?? 0;
  }
  return i;
}

const calls = (text, names) => [...text.matchAll(
  new RegExp(`\\b(?:${names})\\(`, 'g'))].map((m) => ({ at: m.index,
  end: closes(text, m.index + m[0].length) }));

/** The bare writes of `text` that name an order, talk or row file. */
function bare(text) {
  const locked = calls(text, 'withFile');
  return calls(text, 'writeAtomic|writeFileSync|appendFileSync')
    .filter((w) => NAMES.test(text.slice(w.at, w.end)))
    .filter((w) => !locked.some((l) => l.at < w.at && w.end <= l.end))
    .map((w) => text.slice(0, w.at).split('\n').length);
}

/** The tools and the host that runs them. */
const ROOTS = [TOOLS, path.join(TOOLS, '../packages/host-prod/src')];

const found = () => ROOTS.flatMap(code).flatMap((file) => {
  const name = path.relative(TOOLS, file);
  return bare(fs.readFileSync(file, 'utf8')).map((line) => [name, line]);
});

const count = () => found().reduce((n, [f]) => n.set(f, (n.get(f) ?? 0) + 1),
  new Map());

test('no writer of a talk, row or order file is outside its lock', () => {
  assert.deepEqual(found().filter(([f]) => !NOT_A_WRITE_OF_ONE[f])
    .map(([f, l]) => `${f}:${l}`), []);
});

test('an excused file holds the writes it was excused for, no more', () => {
  const now = count();
  assert.deepEqual(Object.entries(NOT_A_WRITE_OF_ONE)
    .filter(([f, [n]]) => now.get(f) !== n)
    .map(([f, [n]]) => `${f}: ${now.get(f) ?? 0}, excused ${n}`), []);
});

test('the walk reads a bare write, and not one under the lock', () => {
  assert.deepEqual(bare("writeAtomic(orderFile, 'x');"), [1]);
  assert.deepEqual(bare('withFile(f, () => {\n'
    + '  writeAtomic(f, rows);\n});'), []);
});

/** `withFile(x, async ...` : the lock would be left before the work ends. */
const WAITS = /\bwithFile\([^;{]*?,\s*async\b/;

test('no caller hands the lock work that waits', () => {
  assert.deepEqual(ROOTS.flatMap(code)
    .filter((f) => WAITS.test(fs.readFileSync(f, 'utf8')))
    .map((f) => path.relative(TOOLS, f)), []);
  assert.match('withFile(file, async () => 1)', WAITS);
});

/** An order read afresh with a talk list laid over it: whatever another
 * writer changed on a talk is replaced without a word. */
const WHOLE_LIST = /\.\.\.\s*read\w*\([^()]*\),\s*\w*[tT]alks\b/;

test('no file sets a whole talk list on an order', () => {
  assert.deepEqual(ROOTS.flatMap(code)
    .filter((f) => WHOLE_LIST.test(fs.readFileSync(f, 'utf8')))
    .map((f) => path.relative(TOOLS, f)), []);
  assert.match('write(file, { ...readOrder(file), talks })', WHOLE_LIST);
});
