// A file that is there but cannot be read is never taken as absent: a
// link that loops says "not there" to a look, and an error to a read.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { pictures } from './lib/page-review-talk.mjs';
import { rowOf } from './lib/preview-row.mjs';
import { judged } from './lib/preview-write.mjs';

const folder = () => fs.mkdtempSync(path.join(os.tmpdir(), 'unread-'));
const loop = (file) => fs.symlinkSync(path.basename(file), file);
const UNREAD = /unreadable: the .* cannot be read/;

test('a changed page picture that cannot be read is said', () => {
  const [was, now] = [folder(), folder()].map((dir, n) => ({ dir,
    code: { text: { 'a.png': `${n}` } } }));
  loop(path.join(was.dir, 'a.png'));
  assert.throws(() => pictures(was, now), UNREAD);
});

const concept = { id: 'c1', headline: 'One.' };
const inputs = (dir) => ({ job: 'INT-u', docs: dir, pool: [], sector: 's',
  model: 'm' });
const kept = (dir) => ({ dir, calls: { writer: 1, judge: 0 }, round: 1,
  verdicts: [], cost: 0, print: 'p' });

test('a passed preview picture that cannot be read is said', () => {
  const dir = folder();
  loop(path.join(dir, 'preview.png'));
  assert.throws(() => rowOf(concept, inputs(dir), kept(dir),
    { passed: true }), UNREAD);
});

test('the judge\'s answers that cannot be read are said', async () => {
  const dir = folder();
  const d = { floor: async ({ out }) => {
    loop(`${out}.answers.txt`);
    return { costUsd: 0 };
  } };
  await assert.rejects(judged(concept, inputs(dir), d, kept(dir),
    path.join(dir, 'x.png'), {}, false), UNREAD);
});
