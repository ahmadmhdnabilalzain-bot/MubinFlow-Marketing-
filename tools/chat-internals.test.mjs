// The last guard before a reply leaves: honest sentences pass, our
// workings never do, and every tool name the runner defines counts.
import 'tsx';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { test } from 'node:test';
import { showsInternals } from './lib/chat-stuck.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const HONEST = [
  'We build apps/websites for your shop.',
  'See your jobs/careers page first.',
  'Our packages/plans are on the price page.',
  'Your menu is at www.example.ae/menu/today.json already.',
  'Visit https://mubin.example/docs/how/to.md for the steps.',
  'Open example.com/apps/shop/page when you can.',
  'The logo file logo.png arrived, and/or send another.',
];
const WORKINGS = [
  '```outcomes\n{}\n```',
  '{"say": "hello"}',
  'It is in tools/lib/chat-talk.mjs.',
  'Read /home/user/repo/tools/lib/chat.mjs today.',
  'I used ./org/prices.json for that.',
  'It is tools\\lib\\x.mjs.',
  'Look under skills/client-onboarding/frameworks.',
  'I saved it in /tmp/x',
  'I ran knowledge_search first.',
  'The mf_locale tool said so.',
];

test('honest sentences pass', async () => {
  for (const words of HONEST) {
    assert.equal(await showsInternals(words), false, words);
  }
});

test('our workings never pass', async () => {
  for (const words of WORKINGS) {
    assert.equal(await showsInternals(words), true, words);
  }
});

test('every tool name the runner defines counts', async () => {
  const found = execFileSync('git', ['grep', '-hoE',
    '\\{ name: "[a-z]+(_[a-z0-9]+)+"', '--', 'packages/runner/src'],
  { cwd: ROOT, encoding: 'utf8' }).match(/[a-z]+(_[a-z0-9]+)+/g) ?? [];
  assert.ok(found.includes('knowledge_search'), found.join());
  for (const name of new Set(found)) {
    assert.equal(await showsInternals(`I ran ${name}.`), true, name);
  }
});
