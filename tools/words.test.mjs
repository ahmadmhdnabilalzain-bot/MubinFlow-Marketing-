import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withBreak, assertFails, append } from './lib/testkit.mjs';
import { BANNED } from './lib/words.mjs';

const ROLE = 'role-pack';
const TOOLS = 'skills/role-pack/tools.md';
const put = (line) => (k) => append(k, TOOLS, `\n${line}\n`);

test('words: an agent releasing it to the client fails', () => {
  const { out } = withBreak(ROLE, put(
    'The SEO specialist releases it to the client.'));
  assertFails(out, 'words', 'tools.md:');
});

test('words: a person releasing it to the client passes', () => {
  const { out } = withBreak(ROLE, put(
    'The Account Manager then signs it off and a person releases it'
    + ' to the client.'));
  assert.equal(out.status, 0, out.stdout);
});

test('words: "<title> releases" fails', () => {
  const { out } = withBreak(ROLE, put('The Account Manager releases it.'));
  assertFails(out, 'words', 'tools.md:');
});

test('words: "released by the <title>" fails', () => {
  const { out } = withBreak(ROLE, put('Released by the creative director.'));
  assertFails(out, 'words', 'tools.md:');
});

test('words: the plain standard wording passes', () => {
  const { out } = withBreak(ROLE, put('The account manager signs it off.'));
  assert.equal(out.status, 0, out.stdout);
});

test('words: a phrase inside a fenced block is ignored', () => {
  const { out } = withBreak(ROLE, put(
    '```\nThe account manager releases it.\n```'));
  assert.equal(out.status, 0, out.stdout);
});

test('words: the patterns are an exported array', () => {
  assert.ok(Array.isArray(BANNED) && BANNED.length >= 2);
});
