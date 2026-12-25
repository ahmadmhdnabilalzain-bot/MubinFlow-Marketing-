// Every loop with no end in its head that waits on something (a seat, a
// provider, a lock) is listed with the line that stops it. A new one with
// no stop listed fails here: a seat asked for ever is paid for ever.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { endlessLoops } from './lib/endless-loops.mjs';

const root = path.resolve(import.meta.dirname, '..');
const listed = JSON.parse(fs.readFileSync(path.join(root,
  'tools/endless-loops.json'), 'utf8'));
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
  const dir = fs.mkdtempSync(path.join(root, 'tools', '.loops-'));
  try {
    for (const [name, head] of [['a', 'for (;;)'], ['b', 'while (true)'],
      ['c', 'for (let n = 0; ; n++)']]) {
      fs.writeFileSync(path.join(dir, `${name}.mjs`),
        `export async function f(ask) { ${head} { await ask(); } }\n`);
    }
    const under = `${path.relative(root, dir)}${path.sep}`;
    assert.equal(endlessLoops(root).filter((l) => l.file.startsWith(under))
      .length, 3);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
