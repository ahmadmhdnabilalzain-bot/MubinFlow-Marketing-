// What a prompt keeps out is read clause by clause (4sd).
import assert from 'node:assert/strict';
import test from 'node:test';
import { openGate, premake } from './lib/pre-make.mjs';

const banned = (prompt) => premake({ kind: 'pictures', madeBy: 'gateway',
  prompt }, { config: openGate() }).map((r) => r.rule);

test('an exclusion does not run past its comma', () => {
  assert.ok(banned('no text, neon glowing sign').includes('neon'));
  assert.ok(banned('without logos, a stock photo of a team')
    .includes('stock'));
  assert.ok(!banned('no people, pure black backdrop')
    .includes('void-colour'), 'black is free (5bb)');
});

test('what a clause or a closed list keeps out is not asked for', () => {
  for (const said of ['No text, no neon, no pure black or white',
    'no text, logos or neon', 'No people, logos, or stock photos',
    'avoid neon and glowing purple']) {
    assert.deepEqual(banned(said).filter((r) => ['neon', 'stock']
      .includes(r)), [], said);
  }
});

test('a two-word item after a comma is still asked for', () => {
  assert.ok(banned('no text, neon sign or banner').includes('neon'));
});
