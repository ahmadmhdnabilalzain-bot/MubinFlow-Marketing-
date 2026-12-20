import test from 'node:test';
import assert from 'node:assert/strict';
import { checkMaster, colours } from './master-check.mjs';

const CLEAN = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10">'
  + '<path id="mark" fill="#0b3d5c" d="M0 0h10v10z"/></svg>';

test('clean master: one colour, outlined, passes', () => {
  const r = checkMaster(CLEAN);
  assert.equal(r.ok, true);
  assert.deepEqual(r.colours, ['#0b3d5c']);
});

test('messy master: text, raster, hidden and default ids are named', () => {
  const svg = CLEAN.replace('<path', '<text id="text12">Najd</text>'
    + '<image href="a.png"/><g display="none"/><path');
  const r = checkMaster(svg);
  assert.equal(r.ok, false);
  assert.equal(r.text, 1);
  assert.equal(r.image, 1);
  assert.equal(r.hidden, 1);
  assert.equal(r.defaultIds, 1);
});

test('edge: #abc and #AABBCC are one colour; a non-SVG throws', () => {
  assert.deepEqual(colours('<g fill="#abc"/><g fill="#AABBCC"/>'),
    ['#aabbcc']);
  assert.throws(() => checkMaster('<html></html>'), /not an SVG/);
});

test('edge: no viewBox and five colours are both reported', () => {
  const svg = '<svg><g fill="#111111"/><g fill="#222222"/>'
    + '<g fill="#333333"/><g fill="#444444"/><g fill="red"/></svg>';
  const r = checkMaster(svg);
  assert.ok(r.findings.some((x) => x.startsWith('no viewBox')));
  assert.ok(r.findings.some((x) => x.startsWith('5 colours')));
});

test('default allows at most two colours (card-bans 76)', () => {
  const g = (c) => `<g fill="${c}"/>`;
  const two = `<svg viewBox="0 0 1 1">${g('#111111')}${g('#222222')}</svg>`;
  const three = `<svg viewBox="0 0 1 1">${g('#111111')}${g('#222222')}`
    + `${g('#333333')}</svg>`;
  assert.equal(checkMaster(two).ok, true);
  assert.ok(checkMaster(three).findings.some((x) => x.startsWith('3 colours')));
});
