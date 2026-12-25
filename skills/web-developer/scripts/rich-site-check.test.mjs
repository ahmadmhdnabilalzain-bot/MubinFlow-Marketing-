import test from 'node:test';
import assert from 'node:assert/strict';
import { checkPage, checkSceneBudget, textureMB, visibleText }
  from './rich-site-check.mjs';

const TEXT = 'Build your bike or car in our Dubai workshop. '.repeat(6);
const GOOD = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Dune Workshop</title><meta name="description" content="x">
<link rel="preload" as="font" type="font/woff2" crossorigin href="/f.woff2">
<style>@font-face{font-family:F;src:url(/f.woff2);font-display:swap}
@media (prefers-reduced-motion:reduce){canvas{display:none}}</style>
<script type="application/ld+json">{"@type":"AutoRepair"}</script>
</head><body><main><h1>Dune Workshop</h1>
<img src="a.avif" width="1600" height="900" fetchpriority="high" alt="">
<canvas role="img" aria-label="Bike preview"></canvas>
<p>${TEXT}</p></main></body></html>`;

const ids = (list) => list.map((x) => x.id).sort();

test('a sound rich page has no findings', () => {
  assert.deepEqual(checkPage(GOOD), []);
  assert.ok(visibleText(GOOD).length > 200);
});

test('a bad page is flagged by name, attribute order aside', () => {
  const bad = GOOD.replace('<img src="a.avif" width="1600" height="900" ' +
    'fetchpriority="high" alt="">', '<IMG loading="lazy" src="a.avif">')
    .replace('role="img" aria-label="Bike preview"', '')
    .replace('<h1>Dune Workshop</h1>', '')
    .replace(' crossorigin', '');
  const got = ids(checkPage(bad));
  for (const id of ['lazy-hero', 'canvas-unnamed', 'no-h1',
    'font-crossorigin', 'img-size', 'no-fetchpriority']) {
    assert.ok(got.includes(id), id + ' in ' + got.join(','));
  }
});

test('edge: reduced motion found in the page script text', () => {
  const noMedia = GOOD.replace(/@media[^}]*}}/, '');
  assert.ok(ids(checkPage(noMedia)).includes('no-reduced-motion'));
  const extra = "matchMedia('(prefers-reduced-motion: reduce)')";
  assert.ok(!ids(checkPage(noMedia, extra)).includes('no-reduced-motion'));
});

test('texture memory is width x height x bytes x mips', () => {
  const mb = textureMB([{ w: 2048, h: 2048 }]);
  assert.ok(Math.abs(mb - 21.33) < 0.01, String(mb));
  const r = checkSceneBudget({ tier: 'mid', drawCalls: 80,
    triangles: 90000, pixelRatio: 1.5, shadowLights: 1, postPasses: 0,
    textures: [{ name: 'body', w: 2048, h: 2048 }] });
  assert.deepEqual(r.findings, []);
});

test('edge: compressed textures pass where raw ones fail', () => {
  const five = (format) => Array.from({ length: 5 }, (_, i) =>
    ({ name: 't' + i, w: 2048, h: 2048, format }));
  const base = { tier: 'mid', drawCalls: 90, triangles: 100000,
    pixelRatio: 1.5 };
  const raw = checkSceneBudget({ ...base, textures: five('rgba8') });
  assert.ok(ids(raw.findings).includes('texture-mb'));  // 106 MB over 96
  const astc = checkSceneBudget({ ...base, textures: five('astc-4x4') });
  assert.deepEqual(astc.findings, []);                  // 26.7 MB
  const big = checkSceneBudget({ ...base, textures: [{ name: 'x', w: 4096,
    h: 4096, format: 'astc-4x4' }] });
  assert.ok(ids(big.findings).includes('texture-size'));
  assert.throws(() => textureMB([{ w: 1, h: 1, format: 'png' }]));
});

test('a written scene budget in the manifest replaces the tier figure', () => {
  const base = { tier: 'mid', triangles: 300000 };
  assert.deepEqual(ids(checkSceneBudget(base).findings), ['triangles']);
  const r = checkSceneBudget({ ...base, budget: { tris: 500000 } });
  assert.deepEqual(r.findings, []);
  assert.throws(() => checkSceneBudget({ ...base, budget: { tri: 1 } }),
    /unknown budget key/);
});
