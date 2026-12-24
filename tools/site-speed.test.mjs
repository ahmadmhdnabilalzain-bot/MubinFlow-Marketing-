// The speed standard's code checks (clean-pool/websites/speed/).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { htaccessFile } from './lib/site-headers.mjs';
import { optimiseSite } from './lib/site-optimise.mjs';

const faults = (files) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'speed-'));
  for (const [name, body] of Object.entries(files)) {
    fs.writeFileSync(path.join(dir, name), body);
  }
  try {
    return optimiseSite(dir).problems;
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
};
const film = (more) => '<video poster="p.webp" preload="none" autoplay '
  + `${more}data-src="f.mp4"></video>`;

test('the Apache file turns compression on for text, not pictures', () => {
  const out = htaccessFile([{ file: 'index.html' }]);
  for (const type of ['text/html', 'text/css', 'text/javascript',
    'application/json', 'image/svg+xml']) {
    assert.match(out, new RegExp(`DEFLATE[^\n]*${type.replace('+', '\\+')}`));
  }
  assert.doesNotMatch(out, /DEFLATE[^\n]*image\/(webp|avif)/);
});

test('a film that starts by itself must be muted and inline', () => {
  assert.match(faults({ 'index.html': film('') }).join(), /muted playsinline/);
  assert.match(faults({ 'index.html': film('muted ') }).join(),
    /muted playsinline/);
  assert.deepEqual(faults({ 'index.html': film('muted playsinline ') }), []);
});

test('a typeface without font-display is refused', () => {
  const face = (more) => `@font-face{font-family:x;src:url(x.woff2)${more}}`;
  assert.match(faults({ 'a.css': face('') }).join(), /font-display/);
  assert.match(faults({ 'index.html': `<style>${face('')}</style>` }).join(),
    /font-display/);
  assert.deepEqual(faults({ 'a.css': face(';font-display:swap') }), []);
});
