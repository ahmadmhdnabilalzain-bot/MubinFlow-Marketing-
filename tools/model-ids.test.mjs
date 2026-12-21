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
