// The picture that stands for a live scene says its size, so the page does
// not jump and the image check keeps the site (every client's website).
import test from 'node:test';
import assert from 'node:assert/strict';
import { withMedia } from './lib/site-build/media.mjs';

const body = '<section><h1>Hello</h1></section><section><p>Words</p>'
  + '</section>';
const made = (items, screens = {}) => withMedia(body, { key: 'home' },
  { media: { pages: ['home'], items }, screens, brand: 'Example' });

test('a live scene’s poster carries width and height', () => {
  const html = made([{ kind: 'scene', url: 'assets/x.glb' }],
    { a: { src: 'assets/a.png', w: 800, h: 600 } });
  assert.match(html, /<img [^>]*src="\/assets\/a\.png" width="800" /);
  assert.match(html, /height="600"/);
});

test('a frame set’s still carries width and height', () => {
  const html = made([{ kind: 'frames', folder: 'assets/f',
    still: 'assets/s.webp', w: 1280, h: 720, ground: '#fff', ink: '#000' }]);
  assert.match(html, /src="\/assets\/s\.webp" width="1280" height="720"/);
});
