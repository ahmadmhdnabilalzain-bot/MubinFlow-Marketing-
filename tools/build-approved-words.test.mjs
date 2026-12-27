// The approved words are held by code: a page that says other words is a
// hard difference, though both seats call it taste. USD 0.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import './lib/ts-load.mjs';
import { put, read, run, seat, TIGHTER, world }
  from './lib/build-match-testkit.mjs';
import { missingWords } from './lib/build-words.mjs';
import { unseenIn } from './lib/seen-text.mjs';
import { cardFiles, cardPickRecord } from './lib/card-pick.mjs';

/** A world whose preview `c-1` was approved with `headline`. */
function approved(headline, shows) {
  const w = world();
  const dir = path.dirname(w.file);
  const doc = put(path.join(dir, 'preview.json'), JSON.stringify({ body: {
    previews: [{ concept: 'c-1', headline }] } }));
  const order = read(w.file);
  order.records.push({ artifact: 'concept-preview', files: [doc] });
  fs.writeFileSync(w.file, JSON.stringify(order));
  const built = typeof shows === 'string'
    ? { 'index.html': `<h1>${shows}</h1>` } : shows;
  fs.rmSync(path.join(dir, 'build'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'build'));
  for (const [name, body] of Object.entries(built)) {
    put(path.join(dir, 'build', name), `<!doctype html><meta charset="utf-8">`
      + `<meta name="viewport" content="width=device-width">${body}`);
  }
  return w;
}
const lost = (headline, shows) => {
  const w = approved(headline, shows);
  return missingWords({ ...read(w.file), buildMatch: [{ concept: 'c-1' }] },
    w.file);
};

for (const [name, headline, shows] of [
  ['case and spaces', 'Fresh bread at 7', 'FRESH\n  <em>bread</em> at 7'],
  ['an entity', 'Salt & smoke', 'Salt &amp; smoke'],
  ['Arabic', 'خبز طازج كل صباح', '<span>خبز طازج</span>  كل صباح']]) {
  test(`the approved words are on the page: ${name}`, async () => {
    assert.equal(await lost(headline, shows), undefined);
  });
}

for (const [name, headline, shows] of [
  ['other words', 'Fresh bread at 7', 'Warm bread at 7'],
  ['another number', 'Open from 7', 'Open from 9'],
  ['another price', 'Lunch for AED 35', 'Lunch for AED 3.5'],
  ['other Arabic', 'خبز طازج كل صباح', 'خبز طازج كل مساء']]) {
  test(`the page says ${name}: they are missing`, async () => {
    assert.equal(await lost(headline, shows), headline);
  });
}

const HEAD = 'Summer sale from AED 35';
const AR = 'خبز طازج كل صباح';
const h1 = (words, style = '') => `<h1 style="${style}">${words}</h1>`;
const letters = [...HEAD].map((c) => c === ' ' ? ' '
  : `<span style="display:inline-block">${c}</span>`).join('');
const script = (words) => `<h1 id="h">Loading</h1><script>`
  + `document.getElementById('h').textContent='${words}'</script>`;

for (const [name, shows] of [
  ['split mark-up', h1('Sum<b>mer</b> sale from AED&nbsp;<i>35</i>')],
  ['one span per letter', h1(letters)],
  ['text put there by a script', script(HEAD)],
  ['a full stop and quotes round them', h1(`“${HEAD}.”`)],
  ['two lines', h1('Summer sale<br>from AED 35')],
  ['gradient letters', h1(HEAD, 'background:linear-gradient(red,blue);'
    + '-webkit-background-clip:text;color:transparent')],
  ['a fade on arrival', `<style>@keyframes in{from{opacity:0}}`
    + `h1{animation:in 30s both}</style>${h1(HEAD)}`]]) {
  test(`a visitor sees them: ${name}`, async () => {
    assert.equal(await lost(HEAD, { 'index.html': shows }), undefined);
  });
}

const other = h1('Warm bread');
for (const [name, built] of [
  ['a longer figure', { 'index.html': h1('Summer sale from AED 350') }],
  ['a figure with thousands', { 'index.html': h1(`${HEAD},000`) }],
  ['a longer word', { 'index.html': h1('Midsummer sale from AED 35') }],
  ['display none', { 'index.html': other + h1(HEAD, 'display:none') }],
  ['visibility hidden', { 'index.html': other
    + h1(HEAD, 'visibility:hidden') }],
  ['no opacity', { 'index.html': other
    + `<div style="opacity:0">${h1(HEAD)}</div>` }],
  ['off the page', { 'index.html': other
    + h1(HEAD, 'position:absolute;left:-9999px') }],
  ['one pixel', { 'index.html': other
    + h1(HEAD, 'width:1px;height:1px;overflow:hidden') }],
  ['no size', { 'index.html': other + h1(HEAD, 'font-size:0') }],
  ['no colour', { 'index.html': other + h1(HEAD, 'color:transparent') }],
  ['a template', { 'index.html': `${other}<template>${h1(HEAD)}</template>` }],
  ['the title', { 'index.html': `<title>${HEAD}</title>${other}` }],
  ['another page', { 'index.html': other, 'about.html': h1(HEAD) }],
  ['a script that replaces them', { 'index.html':
    `${h1(HEAD, '')}<script>document.querySelector('h1')`
    + `.textContent='Warm bread'</script>` }],
  ['hidden on a phone', { 'index.html': `<style>@media(max-width:600px){`
    + `h1{display:none}}</style>${h1(HEAD)}` }],
  ['no home page', { 'about.html': h1(HEAD) }],
  ['an empty page', { 'index.html': '' }]]) {
  test(`a visitor does not see them: ${name}`, async () => {
    assert.equal(await lost(HEAD, built), HEAD);
  });
}

const low = `<div style="height:3000px"></div>`
  + `<h2 id="r" style="opacity:0;transition:opacity 20s">${HEAD}</h2>`
  + `<div style="height:3000px"></div>`;
const reveal = `<script>new IntersectionObserver((all, o) => all.forEach(`
  + `(e) => { if (!e.isIntersecting) return; e.target.style.opacity = 1;`
  + ` o.disconnect(); })).observe(document.getElementById('r'))</script>`;

test('words revealed on scroll are seen once the page is scrolled',
  async () => {
    assert.equal(await lost(HEAD, { 'index.html': low + reveal }), undefined);
    assert.equal(await lost(HEAD, { 'index.html': low }), HEAD);
  });

const fading = `<style>h2{opacity:0;transition:opacity .4s}h2.in{opacity:1}`
  + `</style><div style="height:3000px"></div><h2>${HEAD}</h2>`
  + `<div style="height:3000px"></div><script>new IntersectionObserver(`
  + `(all) => all.forEach((e) => e.target.classList.toggle('in', `
  + `e.isIntersecting))).observe(document.querySelector('h2'))</script>`;
const spacedByMargin = `<h1>${HEAD.split(' ')
  .map((w) => `<span style="margin-right:.3em">${w}</span>`).join('')}</h1>`;
const skipped = `<div style="height:4000px"></div>`
  + `<section style="content-visibility:auto">${h1(HEAD)}</section>`;

// no animation the browser knows of: a script draws each step, anew each
// time the words come into view
const tween = `<div style="height:3000px"></div><h1 style="opacity:0">`
  + `${HEAD}</h1><div style="height:3000px"></div><script>`
  + `const h = document.querySelector('h1'); let run = 0;`
  + `new IntersectionObserver(([e]) => { const mine = ++run; let at;`
  + `h.style.opacity = 0; if (!e.isIntersecting) return;`
  + `requestAnimationFrame(function step(now) { if (mine !== run) return;`
  + `at ??= now; const t = Math.min(1, (now - at) / 6000);`
  + `h.style.opacity = t * t; if (t < 1) requestAnimationFrame(step); });`
  + `}).observe(h)</script>`;
const ticking = `${h1(HEAD)}<p id="t">0</p><script>setInterval(() => {`
  + `document.getElementById('t').textContent = Date.now() }, 50)</script>`;

for (const [name, shows] of [
  ['a fade a script draws', tween],
  ['a clock that never stops beside them', ticking],
  ['fading in only while on screen', fading],
  ['words spaced by margin', spacedByMargin],
  ['content skipped until it is near', skipped],
  ['white words on a picture', `<div style="background:linear-gradient(`
    + `45deg,#123,#a55);padding:40px">${h1(HEAD, 'color:white')}</div>`],
  ['pale grey on white', h1(HEAD, 'color:#bbb')],
  ['a slight blur', h1(HEAD, 'filter:blur(1px)')],
  ['small thin pale words', `<p style="font:12px sans-serif;color:#999">`
    + `${HEAD}</p>`],
  ['spread letters', h1(HEAD, 'letter-spacing:.4em')],
  ['Arabic on a phone', `<div dir="rtl">${h1(HEAD)}</div>`]]) {
  test(`a good page passes: ${name}`, async () => {
    assert.equal(await lost(HEAD, { 'index.html': shows }), undefined);
  });
}

const box = 'position:relative';
for (const [name, shows] of [
  ['white on white', h1(HEAD, 'color:#fff')],
  ['under an opaque box', `<div style="${box}">${h1(HEAD)}<div style="`
    + `position:absolute;inset:0;background:#eee"></div></div>`],
  ['behind its background', `<div style="background:#fff">`
    + `${h1(HEAD, `${box};z-index:-1`)}</div>`],
  ['pushed right and clipped', `<div style="overflow:hidden">`
    + `${h1(HEAD, `${box};left:5000px`)}</div>`],
  ['scaled to nothing', h1(HEAD, 'transform:scale(0)')],
  ['clipped away', h1(HEAD, 'clip-path:inset(100%)')],
  ['filtered to nothing', h1(HEAD, 'filter:opacity(0)')],
  ['indented off the page', h1(HEAD, 'text-indent:-9999px;'
    + 'white-space:nowrap;overflow:hidden')],
  ['blurred past reading', h1(HEAD, 'filter:blur(14px)')],
  ['half under a box', `<div style="${box};width:900px">${h1(HEAD)}<div `
    + `style="position:absolute;top:0;bottom:0;left:120px;right:0;`
    + `background:#fff"></div></div>`]]) {
  test(`a visitor does not see them: ${name}`, async () => {
    assert.equal(await lost(HEAD, { 'index.html': other + shows }), HEAD);
  });
}

test('Arabic words are read letter by letter', async () => {
  const rtl = (style) => `<div dir="rtl">${h1(AR, style)}</div>`;
  assert.equal(await lost(AR, { 'index.html': rtl('') }), undefined);
  assert.equal(await lost(AR, { 'index.html': rtl('color:#fff') }), AR);
});

test('Arabic: a longer word is another word', async () => {
  assert.equal(await lost(AR, h1(`${AR}ا`)), AR);
});

test('Arabic is read on the Arabic home page where there is one', async () => {
  const both = `${HEAD} | ${AR}`;
  const home = h1(HEAD);
  assert.equal(await lost(both, { 'index.html': home,
    'ar/index.html': h1(AR) }), undefined);
  assert.equal(await lost(both, { 'index.html': home + h1(AR),
    'ar/index.html': h1('أهلا') }), AR);
});

test('English is read on en/ where the root only sends on', async () => {
  const root = '<meta http-equiv="refresh" content="0; url=/en/">';
  assert.equal(await lost(HEAD, { 'index.html': root,
    'en/index.html': h1(HEAD) }), undefined);
  assert.equal(await lost(HEAD, { 'index.html': h1(HEAD),
    'en/index.html': h1('Warm bread') }), HEAD);
});

/** A card order as the pick files it: the record names the card only. */
function carded(filled, shows) {
  const w = approved('', shows);
  const { cards, picture } = cardFiles(w.file, 'card-s-3');
  put(picture, 'card picture');
  if (filled) {
    put(cards, JSON.stringify({ kept: [{ id: 'card-s-3', filled }],
      shown: ['card-s-3'] }));
  }
  const ownerPick = cardPickRecord(w.file, { ids: ['card-s-3'],
    words: 'this one' }, 'owner', '2026-12-27T00:00:00Z');
  return { w, order: { ...read(w.file), ownerPick } };
}

for (const [name, order] of [
  ['a picked card', (o) => o],
  ['an app pick in the older form', ({ ownerPick: _, ...o }) => ({ ...o,
    conceptPath: 'cards', picks: [{ pick: 'card-s-3' }] })]]) {
  test(`the headline of ${name} is held against the page`, async () => {
    const card = { headline: HEAD, headlineAr: AR };
    const both = carded(card, `${HEAD}</h1><h1>${AR}`);
    assert.equal(await missingWords(order(both.order), both.w.file),
      undefined);
    const english = carded(card, HEAD);
    assert.equal(await missingWords(order(english.order), english.w.file),
      AR);
  });
}

test('a picked card whose headline cannot be had is never a pass',
  async () => {
    const none = carded({ lead: 'no headline' }, HEAD);
    await assert.rejects(missingWords(none.order, none.w.file), /headline/);
    const gone = carded(null, HEAD);
    await assert.rejects(missingWords(gone.order, gone.w.file), /headline/);
  });

test('a page that cannot be read is never a pass', async () => {
  const w = approved(HEAD, HEAD);
  const order = { ...read(w.file), buildMatch: [{ concept: 'c-1' }] };
  const read_ = async () => { throw new Error('no browser'); };
  await assert.rejects(missingWords(order, w.file, { read: read_ }),
    /no browser/);
  fs.rmSync(path.join(path.dirname(w.file), 'build'), { recursive: true });
  await assert.rejects(missingWords(order, w.file), /no built page/);
});

test('both seats call other words taste: "stands" lifts nothing, one row',
  async () => {
    const w = approved('Fresh bread at 7', 'Warm bread at 7');
    const ask = seat(['differs'], [], true, TIGHTER);
    const still = { maker: async () => ({ ok: false, code: 'failed',
      message: 'refused' }), flow: {} };
    assert.notEqual((await run(w, { ask, seen: unseenIn }, still)).ok, true);
    await run(w, { ask, seen: unseenIn }, still);
    const held = (read(w.file).approvals ?? [])
      .filter((r) => r.kind === 'held');
    assert.equal(held.length, 1, JSON.stringify(held));
  });

// Vowel marks and stretching are no words: a card without them is shown
// by a page with them, and the other way round.
test('Arabic vowel marks and stretching do not count', async () => {
  const w = world();
  const dir = path.join(w.dir, 'marks');
  const html = (words) => `<!doctype html><meta charset="utf-8">`
    + `<h1 dir="rtl">${words}</h1>`;
  const plain = 'برنامج يدير شركتك';
  const marked = 'بَرنامَج يُدير شَرِكَتـَك';
  for (const [shows, approved] of [[marked, plain], [plain, marked]]) {
    put(path.join(dir, 'index.html'), html(shows));
    assert.deepEqual(await unseenIn(dir, { '': [approved] }), []);
  }
  // a hamza is a letter of the word, not a mark
  put(path.join(dir, 'index.html'), html('أعمال'));
  assert.deepEqual(await unseenIn(dir, { '': ['اعمال'] }), ['اعمال']);
});
