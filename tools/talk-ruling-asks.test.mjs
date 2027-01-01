// LEDGER 5df: a ruling is not asked for agreement. No ask in the product
// offers the side that takes it a way to refuse.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const INVITES = new RegExp(['accept (the|this|that) ruling',
  '(if|only if) you (have it and )?accept', 'have it and accept',
  'accept it, stop', 'what you (now )?accept\\.', 'why you will not',
  'if you will not'].join('|'), 'i');

/** A file's text with strings joined over their lines, as one reads. */
const said = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8')
  .replace(/["'`]\s*\n\s*\+\s*["'`]/g, '');

const files = () => execFileSync('git', ['ls-files', '-z', 'packages',
  'apps', 'tools'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 })
  .split('\0').filter((f) => /\.(m?js|tsx?)$/.test(f)
    && !/\.test\.|\/tests\/|testkit|fixtures|talk-probes/.test(f)
    && fs.existsSync(path.join(ROOT, f)));

test('no ask invites a side to refuse a ruling', () => {
  assert.deepEqual(files().flatMap((f) => said(f).split('\n')
    .filter((l) => INVITES.test(l)).map((l) => `${f}: ${l.trim()
      .slice(0, 120)}`)), []);
});

test('a planted refusal offer is found', () => {
  assert.match('The manager has ruled. Do you accept the ruling and work',
    INVITES);
});
