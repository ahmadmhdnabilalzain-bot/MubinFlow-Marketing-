process.env.MF_USAGE_SERVICE ??= 'website';
// LEDGER 4ta: the logo gates, one planted fault for each item a machine
// can check (svg hygiene, colour, strokes, small sizes). The clean
// delivery of tools/lib/logo-ban-fixture.mjs passes every gate.
import test from 'node:test';
import assert from 'node:assert/strict';
import { colourFaults, hexOf } from './lib/logo-ban-colour.mjs';
import { cleanDelivery, GOLD, INK, MARK, svg } from
  './lib/logo-ban-fixture.mjs';
import { logoBansGate } from './lib/logo-bans.mjs';
import { sizeFaults } from './lib/logo-ban-size.mjs';
import { strokeFaults, wordmarkWeightFaults } from
  './lib/logo-ban-stroke.mjs';
import { svgHygieneFaults } from './lib/logo-ban-svg.mjs';

const has = (faults, code) => assert.ok(faults.some((f) =>
  f.startsWith(code)), `${code} expected in ${JSON.stringify(faults)}`);
const add = (body) => MARK.replace('</svg>', `${body}</svg>`);

test('the clean delivery passes every gate', async () => {
  const r = await logoBansGate(cleanDelivery());
  assert.deepEqual(r.faults, []);
});

test('a delivery with no master is refused by the master gates', async () => {
  const d = { ...cleanDelivery(), master: undefined };
  const r = await logoBansGate(d);
  assert.ok(r.byGate.svg[0].startsWith('ban-0 no-master'));
});

test('planted 110: a raster image in the master', async () => {
  has(await svgHygieneFaults(add('<image href="a.png"/>')), 'ban-110');
});
test('planted 111: base64, a style tag, editor metadata', async () => {
  const f = await svgHygieneFaults(add('<image href="data:image/png;'
    + 'base64,AAAA"/><style>.a{}</style><metadata/>'));
  has(f, 'ban-111 base64'); has(f, 'ban-111 style-tag');
  has(f, 'ban-111 editor-metadata');
});
test('planted 114: a shadow filter and a blend mode', async () => {
  has(await svgHygieneFaults(add('<filter id="f"><feGaussianBlur/></filter>')),
    'ban-114');
  has(await svgHygieneFaults(add('<g style="mix-blend-mode:multiply"/>')),
    'ban-114');
});
test('planted 136: a mesh gradient', async () => {
  has(await svgHygieneFaults(add('<meshgradient id="m"/>')), 'ban-136');
});
test('planted 116: fractional coordinates', async () => {
  has(await svgHygieneFaults(add('<rect x="12.37" y="0" width="5" '
    + 'height="5"/>')), 'ban-116');
  has(await svgHygieneFaults(add('<path fill="#000" d="M12.37 0H20V5Z"/>')),
    'ban-116');
});
test('planted 50: stroke, duplicate path, open path', async () => {
  const f = await svgHygieneFaults(add('<path d="M0 0H5V5Z" fill="#000"/>'
    + '<path d="M0 0H5V5Z" fill="#000"/><path d="M0 0H5V5" fill="#000"/>'
    + '<path d="M0 0H9" fill="none" stroke="#000" stroke-width="3"/>'));
  has(f, 'ban-50 unexpanded-stroke'); has(f, 'ban-50 duplicate-path');
  has(f, 'ban-50 open-path');
});
test('planted 125: mixed stroke caps', async () => {
  has(await svgHygieneFaults(add('<path d="M0 0H9" stroke="#000" '
    + 'stroke-linecap="round"/><path d="M0 9H9" stroke="#000"/>')),
  'ban-125');
});
test('planted 124: empty group, stray point, zero size', async () => {
  const f = await svgHygieneFaults(add('<g></g><path d="M10 10"/>'
    + '<rect x="1" y="1" width="0" height="4"/>'));
  assert.equal(f.filter((x) => x.startsWith('ban-124')).length, 3);
});
test('planted 137: a viewBox wider than the ink', async () => {
  has(await svgHygieneFaults(MARK.replace('0 0 100 100', '-10 -10 120 120')),
    'ban-137');
});

test('planted 58: three colours', async () => {
  has(await colourFaults(add('<path fill="#aa1111" d="M0 0H1V1Z"/>'), []),
    'ban-58');
});
test('planted 61: alpha', async () => {
  has(await colourFaults(MARK.replace('fill="#0b3c5d"', 'fill="#0b3c5d" '
    + 'fill-opacity="0.5"'), []), 'ban-61');
});
test('planted 62 and 67: neon, raw red', async () => {
  has(await colourFaults(MARK.replace(INK, '#00ffff'), []), 'ban-62');
  has(await colourFaults(MARK.replace(INK, '#ff0000'), []), 'ban-67');
  assert.equal(hexOf('rgb(1, 2, 3)'), '#010203');
});
test('planted 51 and 130: touching colours told apart by colour', async () => {
  const f = await colourFaults(svg('0 0 100 100',
    '<path fill="#1a73e8" d="M0 0H50V100H0Z"/>'
    + '<path fill="#e8711a" d="M50 0H100V100H50Z"/>'), []);
  has(f, 'ban-51 colour-only-seam'); has(f, 'ban-130 grey-merge');
});
test('planted 51: a mark that is only a gradient', async () => {
  const g = '<defs><linearGradient id="g"><stop offset="0" stop-color='
    + '"#ffffff"/><stop offset="1" stop-color="#ffffff"/></linearGradient>'
    + '</defs><path fill="url(#g)" d="M0 0H100V100H0Z"/>';
  has(await colourFaults(svg('0 0 100 100', g), []), 'ban-51 gradient');
});
test('planted 74: a colour with no CMYK or Pantone row', async () => {
  const f = await colourFaults(MARK, [{ hex: INK, rgb: [11, 60, 93],
    cmyk: [0, 0, 0, 0], pantone: '' }]);
  has(f, 'ban-74 cmyk'); has(f, 'ban-74 pantone');
  has(f, `ban-74 unspecified: ${GOLD}`);
});

test('planted 33: a hairline and a gap under 1.5 pt at card size', async () => {
  has(await strokeFaults(add('<path fill="#0b3c5d" d="M45 48H100V49H45Z"/>')),
    'ban-33 stroke-too-thin');
  has(await strokeFaults(svg('0 0 100 100',
    '<path fill="#000" d="M0 0H49.5V100H0Z"/><path fill="#000" '
    + 'd="M50.5 0H100V100H50.5Z"/>')), 'ban-33 gap-too-thin');
  assert.deepEqual(await strokeFaults(MARK), []);
});
test('planted 80: a hairline weight and a thin letter', async () => {
  const thin = svg('0 0 200 40', '<path fill="#000" d="M0 0H200V1H0Z"/>'
    + '<path fill="#000" d="M0 39H200V40H0Z"/>');
  has(await wordmarkWeightFaults(thin, { weight: 700 }), 'ban-80 thin-letter');
  has(await wordmarkWeightFaults(MARK, { weight: 200 }),
    'ban-80 hairline-weight');
});

test('planted 106, 144, 121: a mark that smudges small', async () => {
  const bars = Array.from({ length: 12 }, (_, i) => `<path fill="#000" `
    + `d="M${i * 8} 0H${i * 8 + 3}V100H${i * 8}Z"/>`).join('');
  const f = await sizeFaults(svg('0 0 91 100', bars));
  has(f, 'ban-106 smudges'); has(f, 'ban-144 smudges');
  assert.deepEqual(await sizeFaults(MARK), []);
});
