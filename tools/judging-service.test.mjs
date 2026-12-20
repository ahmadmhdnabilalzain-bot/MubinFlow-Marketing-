// LEDGER 4vc (owner): the review and the judge of a piece carry the
// same service pool prefix as its maker. Static: every review and
// judge call site that opens the door names the job's service (its
// own `service:` from the job, or the caller's context spread whole).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

/** The `withUsage(` / `gatedCommand(` openings in `src`, each with
 * the text up to its first `=>`, which holds the caller's keys. */
function doorCalls(src) {
  const out = [];
  for (const m of src.matchAll(/(withUsage)\(\{([\s\S]*?)\}, (\(\)|\()/g)) {
    out.push(m[2]);
  }
  return out;
}

const NAMES = /\bservice:\s*(input|ctx|c|a|job)\.service\b|\.\.\.ctx\b/;
const names = (keys) => NAMES.test(keys);
const isReviewOrJudge = (keys) => /review|judge/i.test(keys);

/** The problems of one file's review and judge door calls. */
export function problems(src) {
  const calls = doorCalls(src).filter(isReviewOrJudge);
  const out = calls.filter((k) => !names(k)).map((k) => `no service: ${
    k.replace(/\s+/g, ' ').slice(0, 70)}`);
  return calls.length ? out : ['no review or judge door call found'];
}

const SITES = ['tools/lib/gen-loop-chat.mjs', 'tools/lib/gen-loop-session.mjs',
  'tools/lib/bar-judge.mjs'];

test('4vc: gen-loop review and bar-judge pass the job service', () => {
  for (const f of SITES) assert.deepEqual(problems(read(f)), [], f);
});

test('4vc: the gen-loop reviews spread the usage context (it names '
  + 'the service)', () => {
  for (const f of SITES.slice(0, 2)) {
    assert.match(read(f), /const ctx = \{ \.\.\.usageContext\(\)/, f);
  }
});

test('4vc: the exam maker, reviewer and judge name one service', () => {
  const src = read('tools/lib/pool-exam-run.mjs');
  assert.match(src, /role,\s+service: ctx\.service/);
  const j = src.slice(src.indexOf('barJudge({'));
  assert.match(j.slice(0, 400), /: ctx\.service/);
});

test('4vc: the floor seats of the runner name the service', () => {
  const src = read('packages/runner/src/floor-seats.ts');
  assert.match(src, /role: c\.role,\s+service: c\.service/);
});

test('4vc planted: a judge called with another service fails', () => {
  const src = read('tools/lib/bar-judge.mjs');
  assert.ok(src.includes('service: input.service'));
  assert.deepEqual(problems(src), []);
  const bad = src.replace('service: input.service,', 'service: "seo-geo",');
  assert.match(problems(bad).join(), /no service/);
  const none = src.replace('service: input.service,', '');
  assert.match(problems(none).join(), /no service/);
});

test('4vc planted: a gen-loop review that drops the context fails', () => {
  const src = read('tools/lib/gen-loop-session.mjs');
  const bad = src.replace('withUsage({ ...ctx, step: `${ctx.step}-review` }',
    'withUsage({ step: `${ctx.step}-review` }');
  assert.notEqual(bad, src);
  assert.match(problems(bad).join(), /no service/);
});
