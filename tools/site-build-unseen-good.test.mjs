// W-WAVE1 review: what a good page does with its words is no fault, in
// English and in Arabic.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { clipFaults } from './lib/page-clip.mjs';
import { build, IDS } from './live/web-sections/kit.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'good-'));
const font = (f) => `url(data:font/woff2;base64,${fs.readFileSync(new URL(
  `./lib/site-fonts/${f}.woff2`, import.meta.url)).toString('base64')})`;
const FACES = `@font-face{font-family:A;src:${font('amiri-arabic-700')}}`
  + `@font-face{font-family:P;src:${font(
    'ibm-plex-sans-arabic-arabic-600')}}`;
const check = async (name, body, css = '') => {
  const f = path.join(dir, `${name}.html`);
  fs.writeFileSync(f, '<!doctype html><html><meta charset="utf-8"><meta '
    + 'name="viewport" content="width=device-width"><style>body{margin:0;'
    + `font:20px sans-serif;background:#fff}${FACES}${css}</style><body>${
      body}</body></html>`);
  return clipFaults(f, { widths: [390] });
};
const P = '<p>Words here</p>';

const GOOD = {
  'a row scrolling the other way': ['<div dir="ltr" class="r"><p>One</p>'
    + '<p>Two</p><p>Three</p></div>',
    '.r{display:flex;gap:500px;overflow:auto}'],
  'a reveal on scroll': ['<div style="height:1500px"></div><p id="r">Later'
    + '</p><script>new IntersectionObserver((e)=>e.forEach((x)=>{if('
    + 'x.isIntersecting)x.target.style.opacity=1})).observe(r)</script>',
    '#r{opacity:0}'],
  'slides off the frame': ['<div class="c"><div class="t"><p>One</p><p>Two'
    + '</p></div><button aria-label="Next">›</button></div>',
    '.c{overflow:hidden}.t{display:flex}.t p{min-width:100%}'],
  'a closed accordion': ['<button aria-expanded="false">Open</button>'
    + '<div class="a"><p>Answer</p></div>', '.a{height:0;overflow:hidden}'],
  'a closed grid fold': ['<button aria-expanded="false" aria-controls="g">'
    + 'Open</button><div id="g"><div><p>Answer</p></div></div>',
    '#g{display:grid;grid-template-rows:0fr}#g>div{overflow:hidden;'
    + 'min-height:0}'],
  'an inactive tab': ['<div role="tabpanel" class="o"><p>Other</p></div>',
    '.o{opacity:0}'],
  'a menu off the screen': ['<button aria-expanded="false" '
    + 'aria-controls="m">Menu</button><nav id="m"><a href="#">Home</a></nav>',
    '#m{position:fixed;top:0;inset-inline-start:-300px;width:250px}'],
  'an ellipsis and a clamp': [`<div class="e">${P}</div><p class="l">${
    'many words '.repeat(30)}</p>`, '.e{width:60px}.e p{overflow:hidden;'
    + 'white-space:nowrap;text-overflow:ellipsis}.l{display:-webkit-box;'
    + '-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}'],
  'a ticker run by script': ['<div class="k"><p id="k">News and more news'
    + '</p></div><script>let x=0;setInterval(()=>{x-=9;k.style.transform='
    + '`translateX(${x%600}px)`},30)</script>',
    '.k{overflow:hidden;width:120px}.k p{white-space:nowrap}'],
  'tight Arabic lines': ['<h1 class="a">أنظمة الأعمال المتكاملة</h1>'
    + '<h2 class="p">أنظمة الأعمال</h2>', 'h1,h2{overflow:hidden}'
    + '.a{font-family:A;line-height:1}.p{font-family:P;line-height:1}'],
  'white words on a picture': ['<div class="h"><img alt="" src="data:image/'
    + 'svg+xml,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'9\' height='
    + '\'9\'><rect width=\'9\' height=\'9\'/></svg>"><p>Over</p></div>',
    '.h{position:relative}img{width:100%;height:100px}p{position:absolute;'
    + 'top:0;color:#fff}'],
};

test('good pages get no report', async () => {
  for (const [name, [body, css]] of Object.entries(GOOD)) {
    assert.deepEqual(await check(name.replaceAll(' ', '-'), body, css), [],
      name);
  }
});

test('every section block of ours is read without a report', async () => {
  for (const id of IDS) {
    for (const lang of ['en', 'ar']) {
      const b = await build(id, lang);
      const f = path.join(b.dir, 'index.html');
      fs.writeFileSync(f, b.r.html);
      const faults = (await clipFaults(f, { dirs: [lang === 'ar' ? 'rtl'
        : 'ltr'], widths: [390, 1440] })).filter((x) => /seen|cut off/
        .test(x));
      assert.deepEqual(faults, [], `${id} ${lang}`);
    }
  }
});
