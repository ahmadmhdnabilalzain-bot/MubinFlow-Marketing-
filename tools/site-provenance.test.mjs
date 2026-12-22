// The build's notes of its own fonts and of icons cut from a picture.
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { hostRightsFont } from './site-provenance-kit.mjs';
import { installFonts } from './lib/site-fonts.mjs';
import { noteProvenance, PROVENANCE } from './lib/site-provenance.mjs';

function built(files = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'prov-'));
  const out = path.join(root, 'build');
  fs.mkdirSync(out);
  installFonts(out, true);
  for (const [n, b] of Object.entries(files)) {
    fs.writeFileSync(path.join(out, n), b);
  }
  return { root, out };
}

test('every shipped font has its licence file in a font folder', () => {
  const { root, out } = built();
  const notes = noteProvenance(out, null);
  assert.equal(notes.length, 6);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(root,
    PROVENANCE), 'utf8')), notes);
  for (const n of notes) assert.match(hostRightsFont(n.font), /SIL OPEN/i);
});

test('icons are noted with their picture, a monogram is not', () => {
  const icons = { 'icon-192.png': 'i', 'favicon.ico': 'f' };
  const { out } = built({ ...icons, 'x-hero-picture.png': 'h' });
  const of = (p) => noteProvenance(out, p).filter((n) => n.parent);
  assert.deepEqual(of('x-hero-picture.png').map((n) => n.path),
    ['favicon.ico', 'icon-192.png']);
  assert.deepEqual(of(null), []);
});

test('resized picture copies are noted with the picture they came from',
  () => {
    const h8 = crypto.createHash('sha256').update('h').digest('hex')
      .slice(0, 8);
    const { out } = built({ 'x-hero-picture.png': 'h' });
    fs.mkdirSync(path.join(out, 'img'));
    for (const n of [`x-hero-picture.${h8}-480.avif`,
      'x-hero-picture.00000000-480.webp']) {
      fs.writeFileSync(path.join(out, 'img', n), 'v');
    }
    const got = noteProvenance(out, null).filter((n) => n.parent);
    assert.deepEqual(got.map((n) => [n.path, n.parent, n.step]),
      [[`img/x-hero-picture.${h8}-480.avif`, 'x-hero-picture.png',
        'optimise-pictures']]);
  });
