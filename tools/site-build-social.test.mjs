// The footer links only the accounts filed on the order (W-SITE-BUILD).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { socialRow } from './lib/site-build/social.mjs';

test('each filed account is linked under its platform name', () => {
  const html = socialRow([
    { platform: 'linkedin', url: 'https://example.com/a' },
    { platform: 'youtube', url: 'https://example.com/b' }]);
  assert.equal(html.match(/<a /g).length, 2);
  assert.match(html, /<bdi>LinkedIn<\/bdi>/);
});

test('nothing filed, or not a safe address, links nothing', () => {
  assert.equal(socialRow(undefined), '');
  assert.equal(socialRow([{ platform: 'x', url: 'javascript:1' },
    { platform: 'unknown', url: 'https://example.com' }]), '');
});
