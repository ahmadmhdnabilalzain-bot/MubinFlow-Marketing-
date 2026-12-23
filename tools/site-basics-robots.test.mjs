// The robots check of the search basics: a block on one named bot is not
// a block on everyone, and a block on everyone is still found.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { checkSiteBasics } from './lib/site-basics.mjs';

const blocked = (robots) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'robots-'));
  fs.writeFileSync(path.join(dir, 'index.html'), '<html><head></head></html>');
  fs.writeFileSync(path.join(dir, 'robots.txt'), robots);
  const found = checkSiteBasics({ root: dir,
    origin: 'https://example.test' });
  fs.rmSync(dir, { recursive: true, force: true });
  return found.some((p) => /blocks everything/.test(p));
};

test('blocking one bot is not blocking everyone', () => {
  assert.equal(blocked('User-agent: *\nAllow: /\n\n'
    + 'User-agent: GPTBot\nDisallow: /\n'), false);
});

test('blocking everyone is found', () => {
  assert.equal(blocked('User-agent: *\nDisallow: /\n'), true);
});
