// No script seats a judge outside the held road (lib/talk-guard-judge.mjs):
// a held talk files its row, or nobody is told to release it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { sources } from './lib/talk-guard.mjs';
import { unheld } from './lib/talk-guard-judge.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const FILES = sources(path.join(ROOT, 'tools'))
  .filter((f) => f.endsWith('.mjs'))
  .map((f) => [f, fs.readFileSync(f, 'utf8')]);
const seen = (files) => unheld(files).map((h) =>
  `${path.relative(ROOT, h.file)} ${h.unit || '(top)'}`
  + ` seated at ${path.relative(ROOT, h.seatedAt.split(':')[0])}`);
const planted = (code, more = {}) => unheld(Object.entries({
  '/a.mjs': code, ...more })).map((h) => `${h.file}#${h.unit}`);

test('a judge seated with no hold is seen', () => {
  assert.deepEqual(planted(`async function main() {
    await m.marketingMockupJudge({ seats: judgeSeats({}) }); }`),
  ['/a.mjs#main']);
  assert.deepEqual(planted(`async function main() {
    const d = { talks: talkShelf(x) };
    await m.marketingEffectPairJudge(d, {}); }`), ['/a.mjs#main']);
  assert.deepEqual(planted(`const v = await m.marketingFloorTalk(
    { talks: talkShelf(OUT) }, {});`), ['/a.mjs#v']);
});

test('a judge seated and held is not', () => {
  assert.deepEqual(planted(`function finish(v) { holdRuled(a, v.talk); }
    function verdict() { return judgeSeats({}); }
    async function main() { finish(await verdict()); }`), []);
});

test('a talk the caller handed over is the caller\'s to hold', () => {
  assert.deepEqual(planted(`export async function runs({ deps }) {
    const { talks, seats } = deps;
    await m.marketingFloorTalk({ talks, seats }, {}); }`), []);
});

test('a seat taken in another file is followed to who runs it', () => {
  const gate = `export async function verdict() { return judgeSeats({}); }`;
  const use = (more) => planted(`async function main() {
    const v = await (await import('./gate.mjs')).verdict(); ${more} }`,
  { '/gate.mjs': gate });
  assert.deepEqual(use(''), ['/a.mjs#main']);
  assert.deepEqual(use('holdJudged(a, v.talk);'), []);
});

test('every judge seated under tools/ takes the held road', () => {
  assert.ok(FILES.length > 500);
  assert.deepEqual(seen(FILES), []);
});

test('taking the hold out of any seating script turns the guard red', () => {
  const HOLD = /\bhold(Judged|Ruled)\(/;
  const holding = FILES.filter(([f, t]) => /\bjudgeSeats\(/.test(t)
    && HOLD.test(t) && !/function holdRuled\b|testkit/.test(f + t));
  assert.ok(holding.length >= 8, `only ${holding.length} hold`);
  const before = new Set(seen(FILES));
  const green = holding.filter(([file, text]) => seen(FILES.map(([f, t]) =>
    [f, f === file ? text.replace(new RegExp(HOLD, 'g'), 'skipped(') : t]))
    .every((h) => before.has(h)));
  assert.deepEqual(green.map(([f]) => path.relative(ROOT, f)), []);
});
