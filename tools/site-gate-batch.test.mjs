// website-copy sends its Arabic to the gate in batches: every page in
// one, the first screen and the tour lines in another.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { gateGroups } from './lib/site-gate-lines.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'batch-'));
const ctxOf = (seen, edit = (l) => l) => ({ cacheDir: tmp(),
  pageGate: async (lines) => {
    seen.push(lines);
    return { approved: true, lines: edit(lines) };
  } });
const group = (key, ar, check = () => []) => ({ key, check, step: key,
  lines: [{ id: 'title', ar }] });

test('many pages are one gate call, answered page by page', async () => {
  const seen = [];
  const got = await gateGroups(ctxOf(seen), 'pages',
    [group('home', 'أ'), group('about', 'ب')]);
  assert.equal(seen.length, 1);
  assert.deepEqual(seen[0].map((l) => l.id), ['home.title', 'about.title']);
  assert.deepEqual(got.get('about'), [{ id: 'title', ar: 'ب' }]);
});

test('a page a rewrite breaks is named; the others are kept', async () => {
  const seen = [];
  const ctx = ctxOf(seen);
  const bad = group('about', 'ب', () => ['over 60 characters']);
  await assert.rejects(gateGroups(ctx, 'pages', [group('home', 'أ'), bad]),
    /about: over 60 characters/);
  await gateGroups(ctx, 'pages', [group('home', 'أ'), group('about', 'ب')]);
  assert.deepEqual(seen.at(-1).map((l) => l.id), ['about.title']);
});

test('a line an earlier gate passed is not sent again', async () => {
  const seen = [];
  const ctx = { ...ctxOf(seen), approved: new Set(['أ']) };
  const got = await gateGroups(ctx, 'pages',
    [group('home', 'أ'), group('about', 'ب')]);
  assert.deepEqual(seen[0].map((l) => l.id), ['about.title']);
  assert.deepEqual(got.get('home'), [{ id: 'title', ar: 'أ' }]);
});

test('no group, no call', async () => {
  const seen = [];
  assert.equal((await gateGroups(ctxOf(seen), 'pages', [])).size, 0);
  assert.equal(seen.length, 0);
});

test('only the text that changed is sent again', async () => {
  const seen = [];
  const ctx = ctxOf(seen);
  await gateGroups(ctx, 'pages', [group('home', 'أ'), group('about', 'ب')]);
  const got = await gateGroups(ctx, 'pages',
    [group('home', 'أ'), group('about', 'ت')]);
  assert.deepEqual(seen[1].map((l) => l.id), ['about.title']);
  assert.deepEqual(got.get('home'), [{ id: 'title', ar: 'أ' }]);
});
