// A piece bought and not yet filed is collected first, whatever today's
// words are; new words after it was filed are a new piece.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { seed } from './lib/paid-kill-roads.mjs';
import { submits } from './lib/paid-kill-fal.mjs';

const RUN = new URL('./lib/paid-piece-run.mjs', import.meta.url).pathname;

function piece(road) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'paid-piece-'));
  seed(path.join(root, 'work'));
  const run = (WORDS, kill = '', REFUSE = '',
    more = {}) => {
    const p = spawnSync(process.execPath, ['--import', 'tsx', RUN, road,
      root, kill], { encoding: 'utf8',
      env: { ...process.env, WORDS, REFUSE, ...more },
      timeout: 150_000 });
    if (p.signal === 'SIGKILL') return { killed: true };
    const line = p.stdout.split('\n').find((l) => l.startsWith('@@'));
    return line ? JSON.parse(line.slice(2)) : { why: p.stderr.slice(-900) };
  };
  return { run, sends: () => submits(path.join(root, 'fal.log')) };
}

for (const road of ['picture', 'take', 'film']) {
  test(`${road}: died unfiled, asked in other words: collected`, () => {
    const p = piece(road);
    assert.equal(p.run('a loaf on a counter', 'fetch').killed, true);
    assert.deepEqual(p.run('a date cake in a bowl'), { ok: true });
    assert.equal(p.sends(), 1);
  });

  test(`${road}: a refused ask holds nothing against new words`, () => {
    const p = piece(road);
    assert.equal(p.run('a loaf on a shelf', '', '1').ok, false);
    assert.deepEqual(p.run('a loaf in a basket'), { ok: true });
    assert.equal(p.sends(), 1);
  });

  test(`${road}: new words after the piece was filed buy anew`, () => {
    const p = piece(road);
    assert.deepEqual(p.run('a loaf on a counter'), { ok: true });
    assert.deepEqual(p.run('a date cake in a bowl'), { ok: true });
    assert.equal(p.sends(), 2);
  });
}

test('film: died after the door returned, asked in other words', () => {
  const p = piece('film');
  assert.equal(p.run('a loaf on a shelf', 'after').killed, true);
  assert.deepEqual(p.run('a loaf in a basket'), { ok: true });
  assert.equal(p.sends(), 1);
});

for (const road of ['picture', 'take']) {
  test(`${road}: died before its caller filed it, other words`, () => {
    const p = piece(road);
    assert.equal(p.run('a loaf on a shelf', 'after').killed, true);
    assert.deepEqual(p.run('a loaf in a basket'), { ok: true });
    assert.equal(p.sends(), 1);
  });

  test(`${road}: an order from before is collected, not bought`, () => {
    const p = piece(road);
    const old = p.run('a loaf on a shelf', 'fetch', '', { NOPIECE: '1' });
    assert.equal(old.killed, true);
    assert.deepEqual(p.run('a loaf on a shelf'), { ok: true });
    assert.equal(p.sends(), 1);
  });
}

test('picture: a refused paid picture is never served again', () => {
  const p = piece('picture');
  assert.equal(p.run('a loaf on a shelf', '', '', { YOUNG: '1' }).ok, false);
  assert.deepEqual(p.run('a loaf in a basket'), { ok: true });
  assert.equal(p.sends(), 2);
});
