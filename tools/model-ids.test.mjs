// Owner's rule (LEDGER 4yr): every seat on Sonnet or Opus runs 5.6. No
// agent file, runtime config or code default may name a 5.5 Sonnet or
// Opus model for a new run. Price and limit tables keep the 5.5 rows,
// which cost past runs; dated records of past runs are not read here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const OLD = /(claude-)?(sonnet|opus)[- ]5[-.]5(?!\d)/i;
/** Where a model is decided: agent files, config and source code. */
const PLACES = ['agents/*/agent.md', 'org/runtime.json',
  'org/gen-loop.json', 'org/council-claude-limits.json',
  'tests/journeys/*.ts', 'tools/*.mjs', 'tools/*.ts', 'tools/lib',
  'tools/live', 'tools/fixtures/*.mjs', 'packages/*/src/*',
  'packages/*/scripts/*', 'engines/*.py', 'tools/*.json', 'tools/*.sh',
  'apps/web/src/*.ts', 'apps/web/src/*.tsx', 'apps/web/scripts',
  '*.env*', '**/*.env.example'];
/** Price rows for past spend, and tests, which describe past runs. */
const EXEMPT = [/\.test\.[a-z]+$/, /\/tests\//,
  /^packages\/media-gen\/src\/prices-anthropic\.ts$/,
  /^tools\/lib\/usage-prices\.json$/,
  // the seats that made filed records
  /^tools\/lib\/past-seats\.mjs$/];

export function oldModelLines(file, text) {
  return text.split('\n').flatMap((l, i) =>
    OLD.test(l) ? [`${file}:${i + 1}: ${l.trim()}`] : []);
}

function files() {
  return execFileSync('git', ['ls-files', '--cached', '--others',
    '--exclude-standard', '--', ...PLACES], { encoding: 'utf8' })
    .split('\n').filter((f) => f && !EXEMPT.some((re) => re.test(f))
      && fs.existsSync(f));
}

test('the check catches an id and a name, not other figures', () => {
  assert.equal(oldModelLines('a', 'm: claude-opus-5-5').length, 1);
  assert.equal(oldModelLines('a', 'Sonnet 5.5 seat').length, 1);
  assert.deepEqual(oldModelLines('a', 'claude-sonnet-5-6 opus 5.6'), []);
  assert.deepEqual(oldModelLines('a', 'claude-haiku-5-5'), []);
});

test('no agent, config or default names a 5.5 Sonnet or Opus (4yr)', () => {
  const list = files();
  for (const f of ['agents/copywriter/agent.md', 'org/runtime.json',
    'packages/viewer-av/src/claude.ts', 'tools/lib/claude-ask.mjs',
    'engines/blender-image/runner.py', 'tools/audit-allow.json',
    'packages/brand-kit/scripts/mockups-proof.ts']) {
    assert.ok(list.includes(f), `${f} is not being read`);
  }
  assert.deepEqual(list.flatMap((f) =>
    oldModelLines(f, fs.readFileSync(f, 'utf8'))), []);
});

const ANY = /claude-(opus|sonnet)-\d+(-\d+)*/g;
const runtime = () => JSON.parse(fs.readFileSync('org/runtime.json'));

/** The one Opus and the one Sonnet the runtime config seats. */
function pair() {
  const all = Object.values({ ...runtime().models, ...runtime().seats });
  return [...new Set(all.filter((m) => /opus|sonnet/.test(m)))].sort();
}

export const offPair = (text, ok) =>
  [...text.matchAll(ANY)].map((m) => m[0]).filter((m) => !ok.includes(m));

test('the runtime seats one Opus and one Sonnet, both 5.6 (4yr)', () => {
  assert.deepEqual(pair(), ['claude-opus-5-6', 'claude-sonnet-5-6']);
});

test('every Opus or Sonnet default in the app is that pair (4yr)', () => {
  const ok = pair();
  assert.deepEqual(offPair('a claude-opus-4-1 b', ok), ['claude-opus-4-1']);
  assert.deepEqual(files().flatMap((f) =>
    offPair(fs.readFileSync(f, 'utf8'), ok).map((m) => `${f}: ${m}`)), []);
});
