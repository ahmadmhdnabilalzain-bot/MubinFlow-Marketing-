// Every door that sends paid work looks for a declared stop itself,
// last before the send, as well as the gateway under it.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

const root = path.resolve(import.meta.dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const SRC = 'packages/media-gen/src';
const POSTS = /method(?:: |\s*===\s*)"POST"|"POST" as const|call\(d, "POST"/;
const LOOKS = /\blimited\(|\bstoppedNow\(/;
// these hand their send to elevenSend, which looks
const THROUGH = /\belevenSend\(/;
// the type of a request, and the one send queue-film's submit() makes
const NOT_DOORS = ['types.ts', 'job-join.ts'];

test('every seller\'s door looks for the stop before it sends', () => {
  const doors = fs.readdirSync(path.join(root, SRC))
    .filter((n) => n.endsWith('.ts') && !NOT_DOORS.includes(n))
    .filter((n) => POSTS.test(read(`${SRC}/${n}`)));
  assert.ok(doors.length >= 10, doors.join(' '));
  assert.deepEqual(doors.filter((n) => {
    const code = read(`${SRC}/${n}`);
    return !LOOKS.test(code) && !THROUGH.test(code);
  }), []);
  assert.match(read(`${SRC}/ask-limit.ts`), /stoppedNow\(\)/);
});

test('each gateway a script sends through looks for it too', () => {
  const code = read('tools/lib/usage.mjs');
  for (const door of ['gatedReader', 'gatedCommand']) {
    const body = code.slice(code.indexOf(`export async function ${door}(`));
    assert.match(body.slice(0, 900), /await refuseStopped\(\)/, door);
  }
  const fetched = code.slice(code.indexOf('async function gatedFetch('));
  assert.match(fetched.slice(0, 2500), /await refuseStopped\(\)/);
});
