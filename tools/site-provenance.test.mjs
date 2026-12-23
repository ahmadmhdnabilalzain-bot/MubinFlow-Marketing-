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

const ICONS = { 'icon-192.png': 'i', 'favicon.ico': 'f' };
const iconsOf = (out, logo) => noteProvenance(out, logo)
  .filter((n) => n.step === 'site-icons');
const put = (f, b) => {
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, b);
  return f;
};

test('icons are noted with the logo they were cut from', () => {
  const { root, out } = built(ICONS);
  const uploaded = put(path.join(root, 'uploads/logo.svg'), '<svg/>');
  assert.deepEqual(iconsOf(out, uploaded).map((n) => [n.path, n.origin,
    n.parent]), [['favicon.ico', 'derived', 'uploads/logo.svg'],
    ['icon-192.png', 'derived', 'uploads/logo.svg']]);
  const kept = put(path.join(root, 'brand/mark.svg'), '<svg x="1"/>');
  put(path.join(out, 'assets/mark.svg'), '<svg x="1"/>');
  assert.equal(iconsOf(out, kept)[0].parent, 'assets/mark.svg');
});

test('a logo recorded nowhere gives no note; no logo: made by code', () => {
  const { root, out } = built(ICONS);
  const elsewhere = put(path.join(root, 'brand/mark.svg'), '<svg/>');
  assert.deepEqual(iconsOf(out, elsewhere), []);
  assert.deepEqual(iconsOf(out, null).map((n) => [n.origin, n.parent]),
    [['code-made', undefined], ['code-made', undefined]]);
});
