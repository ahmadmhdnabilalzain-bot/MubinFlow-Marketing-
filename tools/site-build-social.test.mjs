// The footer links only the accounts filed on the order (W-SITE-BUILD).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { socialRow } from './lib/site-build/social.mjs';

test('each filed account is its platform mark, read out by name', () => {
  const html = socialRow([
    { platform: 'linkedin', url: 'https://example.com/a' },
    { platform: 'youtube', url: 'https://example.com/b' }]);
  assert.equal(html.match(/<a /g).length, 2);
  assert.match(html, /aria-label="LinkedIn"/);
  assert.match(html, /<!-- Icons: Font Awesome Free .*CC BY 4\.0 -->/);
  assert.equal(html.match(/<svg [^>]*aria-hidden="true"/g).length, 2);
});

test('the five accounts of the order each have their own mark', () => {
  const all = ['linkedin', 'instagram', 'tiktok', 'youtube', 'facebook'];
  const html = socialRow(all.map((platform) => ({ platform,
    url: 'https://example.com/a' })));
  assert.equal(new Set(html.match(/ d="[^"]+"/g)).size, 5);
});

test('nothing filed, or not a safe address, links nothing', () => {
  assert.equal(socialRow(undefined), '');
  assert.equal(socialRow([{ platform: 'x', url: 'javascript:1' },
    { platform: 'unknown', url: 'https://example.com' }]), '');
});
