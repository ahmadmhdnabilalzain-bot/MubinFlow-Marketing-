// W-WAVE1: words that are there and cannot be seen, or are cut off by
// their own box, are refused, in English and in Arabic.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { clipFaults } from './lib/page-clip.mjs';
import { layoutFaults } from './lib/site-build/gates.mjs';
import { hiddenWords } from './lib/site-build/css-hide.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'unseen-'));
const WORDS = { en: 'Words the client signed', ar: 'كلمات وقعها العميل' };
let n = 0;
const page = (css, lang, body) => {
  const f = `p${n += 1}.html`;
  fs.writeFileSync(path.join(dir, f), `<!doctype html><html lang="${lang}" `
    + `dir="${lang === 'ar' ? 'rtl' : 'ltr'}"><meta charset="utf-8">`
    + '<meta name="viewport" content="width=device-width"><style>'
    + 'body{margin:0;background:#fff;color:#111;font:24px sans-serif}'
    + `p{margin:16px}${css}</style><body>${body
      ?? `<div class="box"><p>${WORDS[lang]}</p></div>`}</body></html>`);
  return f;
};

const HIDDEN = {
  'far indent': 'p{text-indent:-9999px;white-space:nowrap}',
  'no height': '.box{height:0;overflow:hidden}',
  'no scale': '.box{transform:scale(0)}',
  'clear ink': 'p{color:rgba(0,0,0,0)}',
  'clear fill': 'p{-webkit-text-fill-color:transparent}',
  'off the page': 'p{position:relative;top:-3000px}',
  'clipped away': '.box{clip-path:inset(50%)}',
  'clipped from below': '.box{clip-path:inset(0 0 100% 0)}',
  'a flat polygon': '.box{clip-path:polygon(0 0,0 0,0 0)}',
  'no filter opacity': '.box{filter:opacity(0)}',
  'ink of the ground': 'p{color:#fff}',
  'ink of its box': '.box{background:#123456}p{color:#123456}',
  'under a plate': '.box{position:relative}.box::after{content:"";'
    + 'position:absolute;inset:0;background:#222}',
};
const CUT = {
  'a box too low': '.box{height:20px;overflow:hidden}p{font-size:40px}',
  'a box too narrow': 'p{width:80px;overflow:hidden;white-space:nowrap}',
};

for (const lang of ['en', 'ar']) {
  test(`the browser finds hidden and cut words (${lang})`, async () => {
    const all = Object.entries({ ...HIDDEN, ...CUT })
      .map(([name, css]) => [name, page(css, lang)]);
    const clean = page('', lang);
    const { faults } = await layoutFaults(dir,
      [clean, ...all.map(([, f]) => f)], []);
    assert.deepEqual(faults.get(clean), []);
    for (const [name, f] of all) {
      const said = name in CUT ? /is cut off/ : /cannot be seen/;
      assert.match(faults.get(f).join('; '), said, name);
    }
  });
}

test('what is hidden by design is left alone', async () => {
  const body = '<a class="skip" href="#m">Skip to the words</a>'
    + '<details><summary>Question</summary><p>Answer</p></details>'
    + '<span class="sr">For a screen reader</span>'
    + '<div aria-hidden="true" style="opacity:0"><p>Ornament</p></div>';
  const f = page('.skip{position:absolute;top:-10rem}.sr{position:absolute;'
    + 'width:1px;height:1px;overflow:hidden}', 'en', body);
  assert.deepEqual(await clipFaults(path.join(dir, f),
    { widths: [390] }), []);
});

test('the one-page check refuses words cut by their box', async () => {
  const f = page(CUT['a box too low'], 'en');
  const faults = await clipFaults(path.join(dir, f), { widths: [390] });
  assert.match(faults.join('; '), /390 px rtl: text "Words.*is cut off/);
});

test('the style check names the rule that hides words', () => {
  for (const css of ['.a{text-indent:-9999px}', '.a{height:0;overflow:hidden}',
    '.a{max-height:0px}', '.a{transform:scale(0)}', '.a{scale:0}',
    '.a{color:rgb(0 0 0/0)}', '.a{color:hsla(0,0%,0%,0)}',
    '.a{color:#0000}', '.a{-webkit-text-fill-color:transparent}']) {
    assert.equal(hiddenWords(css).length, 1, css);
  }
  for (const css of ['.a{text-indent:-1em}', '.a{min-height:0}',
    '.a{line-height:0.9}', '.a{transform:scale(0.95)}', '.a{color:#000}',
    '.a{color:rgb(0 0 0/.5)}', '.a{color:#000000}',
    '.a::after{height:0}', '@keyframes k{from{transform:scale(0)}}']) {
    assert.deepEqual(hiddenWords(css), [], css);
  }
});

test('words the reader\'s scroll or swipe brings are left alone', async () => {
  const f = page('@keyframes w{to{translate:-900px 0}}.run{overflow:hidden}'
    + '.row{display:flex;gap:900px;animation:w linear both;'
    + 'animation-timeline:scroll()}.swipe{overflow:auto;display:flex;'
    + 'gap:900px}main{height:3000px}', 'en', '<main><div class="run">'
    + '<div class="row"><p>One</p><p>Two</p></div></div>'
    + '<div class="swipe"><p>Three</p><p>Four</p></div></main>');
  const { faults } = await layoutFaults(dir, [f], []);
  assert.deepEqual(faults.get(f), []);
});
