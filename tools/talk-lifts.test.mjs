// Every place that acts on a ruling's "stands", a take-back or a release is
// on org/talk-lifts.json with what it lets through; a new one turns this
// red until it says so.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';

const ROOT = new URL('../', import.meta.url);
const list = JSON.parse(fs.readFileSync(new URL('org/talk-lifts.json',
  ROOT), 'utf8'));
const MARK = new RegExp('\\.stands\\b(?!\\()|\\bruledStop\\(|\\bruledMet\\('
  + '|\\bgoesOn\\(|\\.released\\b|\\.takeBack\\b|\\bkeptRefused\\(');
const COMMENT = /^\s*(\/\/|\*|\/\*)/;
const SKIP = ['node_modules', 'talk-probes', 'fixtures'];

const walk = (dir) => fs.readdirSync(new URL(`${dir}/`, ROOT),
  { withFileTypes: true }).flatMap((e) => {
  if (e.isDirectory()) {
    return SKIP.includes(e.name) ? [] : walk(`${dir}/${e.name}`);
  }
  return /\.mjs$/.test(e.name) && !/\.test\.|testkit/.test(e.name)
    ? [`${dir}/${e.name}`] : [];
});

const acting = walk('tools').filter((f) => fs.readFileSync(new URL(f, ROOT),
  'utf8').split('\n').some((l) => !COMMENT.test(l) && MARK.test(l)));
const listed = [...Object.keys(list.lifts), ...list.none];

test('every place that acts on a ruling is on the list', () => {
  assert.deepEqual(acting.filter((f) => !listed.includes(f)), []);
});

test('the list names no place that does not act, and none twice', () => {
  assert.deepEqual(listed.filter((f) => !acting.includes(f)), []);
  assert.equal(new Set(listed).size, listed.length);
});

// the one question, by the two marks or by the gate that lifts nothing
const ASKS = { 'two-marks': /\b(cannotLift|liftSeat|ruledOn)\(|\.lifted\b/,
  nothing: /\bkeptRefused\(/ };

test('each lifting place asks the one question, none unmarked', () => {
  const lifts = Object.entries(list.lifts);
  assert.ok(lifts.length, 'no lifting place is listed');
  for (const [file, [kind, ...what]] of lifts) {
    assert.ok(Object.hasOwn(ASKS, kind), `${file}: ${kind}`);
    assert.match(fs.readFileSync(new URL(file, ROOT), 'utf8'), ASKS[kind],
      file);
    assert.ok(what.join(' ').trim(), file);
  }
});
