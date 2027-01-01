// Every loop with no end in its head that waits on something (a seat, a
// provider, a lock) is listed with the line that stops it. A new one with
// no stop listed fails here: a seat asked for ever is paid for ever.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { endlessLoops } from './lib/endless-loops.mjs';
import { flagLoops } from './lib/flag-loops.mjs';

const root = path.resolve(import.meta.dirname, '..');
const listed = JSON.parse(fs.readFileSync(path.join(root,
  'tools/endless-loops.json'), 'utf8'));
/** A tree of its own for planted loops: other tests read the real one. */
const planted = () => {
  const at = fs.mkdtempSync(path.join(os.tmpdir(), 'loops-'));
  for (const d of ['tools', 'packages']) fs.mkdirSync(path.join(at, d));
  return at;
};
const found = {};
for (const l of endlessLoops(root)) (found[l.file] ??= []).push(l);

test('each loop that waits has its stop listed, and holds it', () => {
  const bad = [];
  for (const [file, loops] of Object.entries(found)) {
    loops.forEach((l, i) => {
      const stop = listed[file]?.[i];
      if (!stop) bad.push(`${file}:${l.line} has no listed stop`);
      else if (!l.body.includes(stop)) {
        bad.push(`${file}:${l.line} no longer holds "${stop}"`);
      }
    });
  }
  assert.deepEqual(bad, []);
});

test('no stop is listed for a loop that is gone', () => {
  assert.deepEqual(Object.entries(listed).filter(([file, stops]) =>
    stops.length !== (found[file]?.length ?? 0)).map(([file]) => file), []);
});

test('a new loop with no stop is found, however it is written', () => {
  const at = planted();
  const dir = path.join(at, 'tools');
  try {
    for (const [name, head] of [['a', 'for (;;)'], ['b', 'while (true)'],
      ['c', 'for (let n = 0; ; n++)']]) {
      fs.writeFileSync(path.join(dir, `${name}.mjs`),
        `export async function f(ask) { ${head} { await ask(); } }\n`);
    }
    const under = `tools${path.sep}`;
    assert.equal(endlessLoops(at).filter((l) => l.file.startsWith(under))
      .length, 3);
  } finally { fs.rmSync(at, { recursive: true, force: true }); }
});

// A `while` on a flag its work may leave unchanged spins for ever and asks
// nobody (brief-arabic, a second "stands"). Each is listed by its head with
// what ends it; a new one, or one with no reason, fails here. The reasons
// are read from the code, not each proven by a run.
const flags = JSON.parse(fs.readFileSync(path.join(root,
  'tools/flag-loops.json'), 'utf8'));

/** The listed loops that say nothing of what ends them. */
const unsaid = (list) => Object.entries(list).flatMap(([file, rows]) => rows
  .filter((r) => !r.ends?.join(' ').trim()).map((r) => `${file}: ${r.loop}`));

test('each loop on a flag is listed by its head, with what ends it', () => {
  const got = {};
  for (const l of flagLoops(root)) (got[l.file] ??= []).push(l.cond);
  assert.deepEqual(got, Object.fromEntries(Object.entries(flags)
    .map(([file, rows]) => [file, rows.map((r) => [r.loop].flat()
      .join(' '))])));
  assert.deepEqual(unsaid(flags), []);
});

test('planted: a listed loop with no reason is found', () => {
  assert.deepEqual(unsaid({ a: [{ loop: 'x', ends: [' '] }, { loop: 'y' }] }),
    ['a: x', 'a: y']);
});

/** Each shape a flag may hide in, and a counted loop that is none. */
const PLANTED = {
  'a while': ['while (more(t)) { t = await t.next(); }', 'more(t)'],
  'a do … while': ['do { await ask(); } while (again);', 'again'],
  'a for on a flag': ['for (; go;) { go = await ask(); }', 'go'],
  'a for that sets its flag': ['for (let go = true; go;) { await ask(); }',
    'go'],
  'a function that awaits itself': ['await f(ask);', 'f() awaits itself'],
  'a flag beside a count': ['while (x.left > 0 || x.go) { await ask(); }',
    'x.left > 0 || x.go'],
};

for (const [name, [body, cond]] of Object.entries(PLANTED)) {
  test(`planted: ${name} is found`, () => {
    const at = planted();
    const dir = path.join(at, 'tools');
    try {
      fs.writeFileSync(path.join(dir, 'a.mjs'), 'export async function f(ask)'
        + ` { ${body} }\n`);
      fs.writeFileSync(path.join(dir, 'b.mjs'), 'export async function g(ask) '
        + '{ for (let n = 0; n < 2; n += 1) await ask(); }\n');
      const under = `tools${path.sep}`;
      assert.deepEqual(flagLoops(at).filter((l) => l.file.startsWith(under))
        .map((l) => l.cond), [cond]);
    } finally { fs.rmSync(at, { recursive: true, force: true }); }
  });
}
