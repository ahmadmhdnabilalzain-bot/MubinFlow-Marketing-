// Every app file that asks a seat for a ruling or its "I have it" hands
// the seat's points to the door; every app channel where code still writes
// a turn with no points is named here
// (org/talk-content.json). The refusal itself is run in the marketing
// package's talk-points-row test.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const ROOT = new URL('..', import.meta.url).pathname;
const channels = JSON.parse(fs.readFileSync(
  `${ROOT}org/talk-channels.json`, 'utf8')).channels;

/** Files that call the door's seats but build none: they pass them on. */
const PASSES = ['talks-gate-take-up.ts'];

/** Channels of the app where code still writes a turn with no points:
 * openings, reader verdicts and writer answers. Closing one takes its
 * name out; a new one is red. */
const OPEN_CHANNELS = [
  'ad-reading', 'alarm-up', 'arabic-approve', 'attempt-judge', 'build-review',
  'click-cap', 'consult', 'council', 'escalation', 'floor-judge', 'hand-over',
  'intake-review', 'intake-watch', 'lesson', 'override', 'reader-panel',
  'return', 'review-point', 'search-change-set', 'support', 'team-queue',
];

const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const sources = (dir) => fs.readdirSync(path.join(ROOT, dir),
  { recursive: true, encoding: 'utf8' })
  .filter((f) => f.endsWith('.ts')).map((f) => `${dir}/${f}`);
const app = () => fs.readdirSync(path.join(ROOT, 'packages'))
  .filter((p) => fs.existsSync(path.join(ROOT, 'packages', p, 'src')))
  .flatMap((p) => sources(`packages/${p}/src`))
  .filter((f) => !f.startsWith('packages/contract/'));

/** A file that asks a ruling seat and never reads its points. */
export const unguarded = (text) => /\bmarketingRuling\(/.test(text)
  && !/\bpoints\b|marketingPointsIn|receiptOf|rulingOf|parseReceipt/
    .test(text);

test('every ruling seat of the app hands its points to the door', () => {
  const sites = channels.flatMap((c) => c.sites ?? [])
    .filter((f) => f.startsWith('packages/'));
  const files = [...new Set([...sites, ...app()])]
    .filter((f) => !PASSES.includes(path.basename(f)));
  assert.deepEqual(files.filter((f) => unguarded(read(f))), []);
});

test('a planted seat that drops the points goes red', () => {
  assert.equal(unguarded(
    'have: marketingRuling(async () => ({ confirmed: true, words }))'),
  true);
});

test('every model door of the app adds the points asked', () => {
  const doors = app().filter((f) => /marketingModelNow\(/.test(read(f)));
  // the SDK session takes its task from the door session above it; the
  // runner only picks the model and hands its task to that session
  const sends = ['sdk-session.ts', 'runner/src/runner.ts'];
  const bare = doors.filter((f) => !sends.some((x) => f.endsWith(x))
    && !/marketingPointsNow\(/.test(read(f)));
  assert.ok(doors.length >= 4);
  assert.deepEqual(bare, []);
});

const WRITES = new RegExp('(?<!function )\\bmarketing(TalkOpen|'
  + 'TalkVerdict|TalkJudged|TalkAnswer|TalkAgain|TalkConfirm|'
  + 'FloorTalk)\\(', 'g');

/** The arguments of the call that opens at `from`. */
function args(text, from) {
  let depth = 1, i = from;
  while (i < text.length && depth) {
    depth += { '(': 1, ')': -1 }[text[i]] ?? 0;
    i += 1;
  }
  return text.slice(from, i);
}

/** A file with a call that writes a turn and hands it no points. */
export const writesBare = (text) => [...text.matchAll(WRITES)]
  .some((m) => !/points/i.test(args(text, m.index + m[0].length)));

test('a channel of the app with no points door is red by name', () => {
  const open = channels.filter((c) => (c.sites ?? [])
    .some((f) => f.startsWith('packages/') && writesBare(read(f))))
    .map((c) => c.id);
  assert.deepEqual(open.sort(), [...OPEN_CHANNELS].sort());
});

test('a planted channel that writes a bare turn goes red', () => {
  assert.equal(writesBare('const t = marketingTalkOpen({ id }, at);'),
    true);
  assert.equal(writesBare('marketingTalkOpen({ id, points }, at)'), false);
});
