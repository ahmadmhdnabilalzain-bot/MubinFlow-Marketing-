// One number of rounds beside a talk (LEDGER 5dg): three rounds, then
// the manager above. Code takes it from marketing-rounds.ts and texts
// say it in words. Other rules keep their own: the client's sold
// revision rounds, the paid makes and meeting formats.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { MARKETING_TALK_ROUNDS }
  from '../packages/contract/src/marketing-rounds.ts';

const ROOT = new URL('..', import.meta.url).pathname;
const OTHER = '(one|two|four|five|six|1|2|4|5|6)';
const PATTERNS = [
  `after ${OTHER} (returns|send-backs)`,
  'the (second|fourth) return goes',
  'second return goes to',
  '(plan|artifact|document|piece) returned twice',
  `${OTHER} rounds of send-backs`,
  `(max|at most) ${OTHER} rounds[,;]`,
  `${OTHER} rounds finished, a decision`,
  // code: a number of its own for a talk or a signer's returns
  '(TALK|GUIDE|READ)_ROUNDS\\s*=\\s*\\d',
  'RETURNS_TO_\\w+\\s*=\\s*\\d',
  'returns( \\?\\? 0\\))?\\s*(>=|<|>)\\s*[1-9]',
].map((p) => new RegExp(p, /[A-Z]{4}/.test(p) ? '' : 'i'));

const SOURCE = 'packages/contract/src/marketing-rounds.ts';
// names the floor gate's tests: the paid makes are another rule
const PAID = 'tools/lib/flow-graph-reqs.mjs';

/** The lines of `text` (wrapped lines joined) that state another number. */
export function otherNumbers(text) {
  const lines = text.split('\n');
  return lines.flatMap((line, i) => {
    const two = `${line} ${(lines[i + 1] ?? '').trim()}`;
    const hit = PATTERNS.some((p) => p.test(line)
      || (p.test(two) && !p.test(lines[i + 1] ?? '')));
    return hit ? [`${i + 1}: ${line.trim()}`] : [];
  });
}

const files = () => execFileSync('git', ['ls-files', 'skills', 'evals',
  'docs/standards', 'packages/*/src/*', 'tools/lib'], { cwd: ROOT,
  encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n')
  .filter((f) => /\.(md|ts|tsx|mjs|json)$/.test(f) && f !== SOURCE
    && f !== PAID && !f.startsWith('skills/taste/library/'));

test('5dg: the guard sees a second number, in words or in code', () => {
  for (const bad of ['After two returns the signer decides.',
    'for a task the host gave; after two\nreturns the signer decides.',
    'export const MARKETING_GUIDE_ROUNDS = 2;',
    'const late = (env.returns ?? 0) >= 2;',
    'A specialist plan returned twice goes up.']) {
    assert.notDeepEqual(otherNumbers(bad), [], bad);
  }
  for (const ok of ['After three returns the signer decides.',
    'Two rounds of changes are included.']) {
    assert.deepEqual(otherNumbers(ok), [], ok);
  }
});

test('5dg: no pack, standard or code states another number', () => {
  assert.equal(MARKETING_TALK_ROUNDS, 3);
  const bad = files().flatMap((f) => otherNumbers(
    fs.readFileSync(`${ROOT}${f}`, 'utf8')).map((l) => `${f}:${l}`));
  assert.deepEqual(bad, []);
});
