// LEDGER 5bb: the optimising steps read from a build, and the speed aim.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { LIMITS, optimiseSite } from './lib/site-optimise.mjs';
import { budgetProblems, BUDGET, speedReport } from './lib/site-vitals.mjs';

function build(html, files = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'opt-'));
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  for (const [n, b] of Object.entries(files)) {
    fs.writeFileSync(path.join(dir, n), b);
  }
  return dir;
}
const big = (n) => Buffer.alloc(n + 1);
const has = (r, re) => assert.match(r.problems.join('\n'), re);

test('a build that did the steps passes and lists them', () => {
  const r = optimiseSite(build('<head><script src="a.js" defer></script>'
    + '</head><img src="p.webp" srcset="p.webp 800w">'
    + '<video poster="p.webp" preload="none" data-src="f.mp4"></video>',
  { 'a.js': 'x', 'p.webp': 'x', 'f.mp4': 'x' }));
  assert.deepEqual(r.problems, []);
  assert.equal(r.done.length, 3);
});

test('each step left out is a fault', () => {
  const r = optimiseSite(build('<head><script src="a.js"></script></head>'
    + '<img src="p.png"><img src="q.webp">'
    + '<video src="f.mp4" autoplay></video>',
  { 'a.js': big(LIMITS.firstScripts), 'p.png': big(LIMITS.picture),
    'q.webp': big(LIMITS.oneSize), 'f.mp4': big(LIMITS.film),
    'm.glb': big(LIMITS.model) }));
  for (const re of [/p\.png is .* WebP/, /q\.webp .* one size/,
    /no still first/, /preload/, /autoplays/, /compress the film/,
    /uncompressed 3D/, /blocks the first screen/, /split it/]) has(r, re);
});

const lhr = (speed, items) => ({ categories: { performance: { score: speed },
  seo: { score: 1 }, accessibility: { score: 1 } }, audits: {
  ...Object.fromEntries(Object.entries(BUDGET).map(([k, v]) =>
    [k, { numericValue: v / 2 }])),
  'total-byte-weight': { details: { items } } } });
const items = [{ url: 'a.mp4', totalBytes: 2048000 }];

test('a low speed score never fails when the report is filled', () => {
  assert.deepEqual(budgetProblems(lhr(0.4, items), '/', [], ['films']), []);
  assert.match(speedReport(lhr(0.4, items), '/', ['films']),
    /optimised: films; weighs most: a\.mp4 2000 KB/);
});

test('under 90 an empty list fails; at 90 none is asked', () => {
  assert.match(budgetProblems(lhr(0.4, items), '/', [], [])[0],
    /no optimising step/);
  assert.match(budgetProblems(lhr(0.4, []), '/', [], ['films'])[0],
    /no heaviest file/);
  assert.deepEqual(budgetProblems(lhr(0.9, []), '/', [], []), []);
});
