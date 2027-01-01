// A ruling is read by `stands` and a confirmation by `confirmed`, never by
// the word a reply happens to start with.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

const ROOT = path.resolve(import.meta.dirname, '..');
const VERDICT = '(?:accept|reject|proceed|stop|enough|not enough|keep|drop'
  + '|confirm|agree|approved?|pass|fail|yes|no)';
const FIRST_WORD = [
  new RegExp(`/\\^(?:\\\\s\\*)?\\(?(?:\\?:)?${VERDICT}\\b`, 'i'),
  new RegExp(`startsWith\\(\\s*['"\`]${VERDICT}\\b`, 'i'),
];
/** Still read by first word, each with why. It may only shrink. */
const SERVICES = 'packages/marketing/src/marketing/services';
const KNOWN = {
  [`${SERVICES}/council-rehearsal.ts`]: 'reads our own prompt, no reply',
  [`${SERVICES}/intake-guards.ts`]:
    'a client typing that they have none of a thing, no ruling',
  'packages/arabic-gate/src/protocol.ts':
    "a reader's VERDICT field, not a ruling",
};

const reads = (text) => FIRST_WORD.some((r) => r.test(text));
/** Only code that handles a talk can read one. */
const talks = (text) => /ruling|\btalk|confirmed/i.test(text);

function sources(dir) {
  return fs.readdirSync(path.join(ROOT, dir), { recursive: true })
    .map((f) => path.join(dir, f))
    .filter((f) => /\.(mjs|ts|tsx)$/.test(f) && !/node_modules/.test(f)
      && !/test|standin|fixtures/.test(f));
}

test('the scan sees the ways a first word was read', () => {
  for (const line of ['/^ACCEPT/.test(a)', '/^\\s*proceed:/i.exec(a)',
    'a.startsWith("Enough:")', "a.startsWith('Stop:')"]) {
    assert.ok(reads(line), line);
  }
  assert.ok(!reads("line.startsWith('Build ')"));
});

test('no place reads a ruling or a confirmation by its first word', () => {
  const dirs = ['tools/lib', ...fs.readdirSync(path.join(ROOT, 'packages'))
    .map((p) => `packages/${p}/src`)
    .filter((d) => fs.existsSync(path.join(ROOT, d)))];
  const found = dirs.flatMap(sources)
    .filter((f) => {
      const text = fs.readFileSync(path.join(ROOT, f), 'utf8');
      return talks(text) && reads(text);
    });
  assert.deepEqual(found.sort(), Object.keys(KNOWN).sort());
});
