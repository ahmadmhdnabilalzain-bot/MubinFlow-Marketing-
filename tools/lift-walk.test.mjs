// Every road of the talk walk (talk-probes) with every ruling "stands"
// (org/talk-lifts.json says what each road may lift): taste by both seats
// ends the talk, a hard or silent seat holds it with one row. And no caller
// decides a lift around the shared function.
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { probeFile } from './lib/talk-channels.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const json = (f) => JSON.parse(fs.readFileSync(`${ROOT}${f}`, 'utf8'));
const ROADS = json('org/talk-channels.json').channels.filter((r) => r.built
  && fs.existsSync(probeFile(ROOT, r.id))).map((r) => r.id);
const LISTED = json('org/talk-lifts.json').roads;
const wordOf = (id) => LISTED[id]?.[0] ?? 'nothing';

const walk = (id, mode) => new Promise((done, fail) => {
  execFile(process.execPath, ['--import', 'tsx',
    'tools/talk-probes/lift-road.mjs', id, mode], { cwd: ROOT,
    timeout: 240_000, maxBuffer: 1e8 }, (error, out) => {
    const line = out.split('\n').find((l) => l.startsWith('LIFT '));
    if (line) done(JSON.parse(line.slice(5)));
    else fail(new Error(`${id} ${mode}: no result (${error?.message})`));
  });
});

/** Why `got` is not what a road of `word` does under `mode`; '' if it is. */
function wrong(word, mode, got) {
  const { stood, asked, held } = got;
  if (word === 'own' || word === 'nothing') {
    return stood.some((t) => t.lifted === true) ? 'lifted' : '';
  }
  if (!asked) return 'no seat was asked';
  if (mode === 'taste') {
    if (!stood.length) return 'no talk stood';
    return stood.every((t) => t.lifted === true) ? ''
      : 'a talk on plain taste did not end';
  }
  if (stood.some((t) => t.lifted === true)) return 'a hard finding lifted';
  if (stood.some((t) => t.most > 1)) return 'two rows for one talk';
  return stood.some((t) => t.rows) || held.length ? '' : 'held with no row';
}

test('every road of the walk is listed, and no other', () => {
  assert.deepEqual(ROADS.filter((id) => !LISTED[id]), []);
  assert.deepEqual(Object.keys(LISTED).filter((id) => !ROADS.includes(id)),
    []);
  for (const [word] of Object.values(LISTED)) {
    assert.ok(['two-marks', 'own', 'nothing'].includes(word), word);
  }
});

const AT_ONCE = 4;

for (const mode of ['taste', 'hard', 'silent']) {
  test(`both seats ${mode}: every "stands" on every road`, async () => {
    const left = [...ROADS];
    const faults = [];
    await Promise.all(Array.from({ length: AT_ONCE }, async () => {
      for (let id = left.shift(); id; id = left.shift()) {
        const why = wrong(wordOf(id), mode, await walk(id, mode));
        if (why) faults.push(`${id}: ${why}`);
      }
    }));
    assert.deepEqual(faults.sort(), []);
  });
}

const files = fs.readdirSync(`${ROOT}tools/lib`).filter((f) => f.endsWith(
  '.mjs') && !f.endsWith('testkit.mjs'));
const using = (re) => files.filter((f) => re.test(fs.readFileSync(
  `${ROOT}tools/lib/${f}`, 'utf8').replace(/^\s*(\/\/|\/\*\*|\*).*$/gm, '')))
  .sort();

test('only the shared function sets a lift', () => {
  const sets = /\blifted\s*(:|=)\s*(true|false|got)/;
  assert.deepEqual(using(sets),
    ['lift-ask.mjs', 'talks.mjs']);
  assert.deepEqual(using(/\bliftAsk\(/), ['lift-ask.mjs', 'talk-seats.mjs']);
  assert.deepEqual(using(/\b(mayLift|cannotLift)\(/), ['brief-arabic-make.mjs',
    'may-lift.mjs']);
});
