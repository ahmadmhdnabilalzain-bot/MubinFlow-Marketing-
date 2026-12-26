// The EPS and the profile pictures are made as code: parsed, not drawn.
import test from 'node:test';
import assert from 'node:assert/strict';
import { markEps, socialFiles, extraFiles } from './lib/logo-extras.mjs';

const id = { slug: 'zaytoon', mark: { grid: 100, shapes: [
  { d: 'M10 90L50 10L90 90Z', fill: 'primary' },
  { d: 'M20 50C30 20 70 20 80 50L20 50Z', fill: 'accent' }] },
palette: [{ id: 'primary', hex: '#145a3c' }, { id: 'accent', hex: '#c58a2b' },
  { id: 'paper', hex: '#f7f3ea' }] };

test('eps: header, box, every path closed and filled, ends clean', () => {
  const t = markEps(id).toString('latin1');
  assert.match(t, /^%!PS-Adobe-3\.0 EPSF-3\.0\n%%BoundingBox: 0 0 400 400/);
  assert.equal((t.match(/newpath/g) ?? []).length, 2);
  assert.equal((t.match(/closepath/g) ?? []).length, 2);
  assert.equal((t.match(/\nfill/g) ?? []).length, 2);
  assert.match(t, /0\.0784 0\.3529 0\.2353 setrgbcolor/);
  assert.ok(!/showpage/.test(t) && t.endsWith('%%EOF\n'));
});
test('profile picture: square and round, well formed, in the box', () => {
  const [a, c] = socialFiles(id);
  assert.equal(a.path, 'social/avatar.svg');
  assert.equal(c.path, 'social/avatar-round.svg');
  for (const f of [a, c]) {
    const t = f.bytes.toString();
    assert.ok(t.startsWith('<svg ') && t.trimEnd().endsWith('</svg>'));
    assert.equal((t.match(/<path /g) ?? []).length, 2);
    assert.equal((t.match(/<g /g) ?? []).length, 1);
    assert.equal((t.match(/<\/g>/g) ?? []).length, 1);
    assert.ok(!/<text|<image|href/.test(t), 'no font, no picture');
    assert.ok(f.bytes.length > 200 && f.bytes.length < 5000);
  }
  assert.match(a.bytes.toString(), /width="1024" height="1024"/);
  assert.match(c.bytes.toString(), /width="1024" height="1024"/);
  assert.match(c.bytes.toString(), /<circle cx="512" cy="512" r="512"/);
  assert.ok(!c.bytes.toString().includes('<rect'));
});
test('the file list', () => {
  assert.deepEqual(extraFiles(id).map((f) => f.path), ['logo/mark-colour.eps',
    'social/avatar.svg', 'social/avatar-round.svg']);
});
