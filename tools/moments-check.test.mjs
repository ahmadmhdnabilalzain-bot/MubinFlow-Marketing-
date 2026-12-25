// The built page is tried for its four moments in a real browser: a page
// with all four passes, one that lacks hover is told which.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { momentsCheck } from './lib/moments-check.mjs';
import { MOMENTS } from './lib/opening-moments.mjs';

const PAGE = (hover) => `<!doctype html><html lang="en" dir="ltr"><head>
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Four</title><style>body{margin:0;background:#fff}
#a{width:60vw;height:30vh;background:#345;animation:in 1.2s both}
@keyframes in{from{transform:translateX(30vw)}}
@media (prefers-reduced-motion:reduce){#a{animation:none}}
button{width:70vw;height:120px;margin:40px;background:#ddd;border:0}
${hover}</style></head><body><div id="a"></div><button>book</button>
<div id="p" style="width:80px;height:80px;background:#090"></div><script>
addEventListener('mousemove', (e) => {
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelector('#p').style.marginLeft = e.clientX / 3 + 'px';
  } });
document.querySelector('button').addEventListener('click', () => {
  document.body.style.background = '#fc0'; });
</script></body></html>`;

const moments = Object.fromEntries(MOMENTS.map((m) => [m, { does: 'x' }]));
const built = (t, hover) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'four-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.writeFileSync(path.join(dir, 'index.html'), PAGE(hover));
  return path.join(dir, 'index.html');
};

test('a page with all four moments passes', async (t) => {
  const file = built(t, 'button:hover,button:focus{background:#36c}');
  assert.deepEqual(await momentsCheck(file, moments), []);
});

test('planted: a page that lacks hover is told which', async (t) => {
  const got = await momentsCheck(built(t, ''), moments);
  assert.ok(got.some((f) => /"on hover or focus"/.test(f)), got.join());
  assert.ok(!got.some((f) => /"on press"|"as the pointer/.test(f)),
    got.join());
});
