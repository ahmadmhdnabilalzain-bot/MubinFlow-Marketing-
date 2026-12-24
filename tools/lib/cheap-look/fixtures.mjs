// For each measured line: a small page that breaks it and one that does
// not (the proof of clean-pool/websites/cheap-look.md). `w` is the width.
import { MORE } from './fixtures-more.mjs';
import { page } from './fixtures-page.mjs';


const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const card = '<div class="c">A card of words</div>';
const CARD = '.g{display:flex;gap:16px;margin:40px}.c{flex:1;padding:24px;'
  + 'background:#fff8;border-radius:12px;height:140px}';
const sec = (h) => `<section style="height:${h}px"><p>Words here</p>`
  + '</section>';
const btn = (t) => `<a class="b" href="#x">${t}</a>`;
const BTN = '.b{display:inline-block;padding:14px 30px;background:#14211c;'
  + 'color:#f4f1ea;margin:8px}.mid{text-align:center}.mid p{margin:auto}';
const LOREM = 'We restore stone courtyards in old houses, one face at a '
  + 'time, by hand. ';

export const FIXTURES = {
  C2: { bad: page(`<div class="mid"><h1>Stone</h1><p>Small line under it</p>${
    btn('Start')}${btn('See work')}</div>`, BTN), good: page(`<h1>Stone</h1>
    <p>Small line under it</p>${btn('Start')}`, BTN) },
  C4: { bad: page('<div class="pill"><span>New</span></div><h1>Stone</h1>',
    '.pill{margin:40px;border:1px solid #888;border-radius:99px;width:80px;'
    + 'height:28px;padding:0 8px}h1{margin-top:8px}'), good: page(
    '<h1>Stone</h1><p>Plain line</p>') },
  C5: { bad: page(`<h1>Stone</h1><div class="g">${many(3, (i) =>
    `<b style="font-size:40px">${i + 1}2+</b>`)}</div>`, CARD),
  good: page('<h1>Stone</h1><p>One proof: <b>12</b> courtyards.</p>') },
  C6: { bad: page('<h1>Stone</h1><p>Scroll down</p>'),
    good: page('<h1>Stone</h1><p>Next: the courtyard</p>') },
  C8: { bad: page(many(8, (i) => `<p style="margin:20px auto;text-align:center">
    Centred block number ${i} of words</p>`)), good: page(many(8, (i) =>
    `<p>Left block number ${i} of words</p>`)) },
  C9: { bad: page(`<main>${many(4, () => sec(400))}</main>`),
    good: page(`<main>${sec(700)}${sec(300)}${sec(900)}${sec(200)}</main>`) },
  C10: { bad: page(`<div class="g">${many(3, () => card)}</div>`, CARD),
    good: page(`<div class="g"><div class="c" style="flex:3">Big one</div>${
      card}</div>`, CARD) },
  C13: { bad: page('<div class="x"><div class="x"><div class="x">Deep</div>'
    + '</div></div>', '.x{border:1px solid #999;padding:20px;margin:20px}'),
  good: page('<div class="x">One box of words</div>',
    '.x{border:1px solid #999;padding:20px;margin:20px}') },
  C18: { bad: page(`<div class="g">${many(4, () => card)}</div>`,
    `${CARD}.g{flex-wrap:wrap}.c{flex:0 0 27%}`), good: page(
    `<div class="g">${many(6, () => card)}</div>`,
    `${CARD}.g{flex-wrap:wrap}.c{flex:0 0 27%}`) },
  C19: { bad: page('<div style="border-bottom:3px solid #555;height:60px">'
    + 'Above</div>'), good: page('<div style="border-bottom:1px solid '
    + '#0001;height:60px">Above</div>') },
  C20: { bad: page(many(9, (i) => `<p style="font-size:${14 + i * 3}px">Size
    </p>`)), good: page('<h1>One</h1><p>Two</p>') },
  C21: { bad: page('<p style="color:#bbb">Pale grey words to read</p>'),
    good: page('<p>Strong dark words to read</p>') },
  C22: { bad: page('<h1 style="font-size:24px">Tiny headline here</h1>'),
    good: page('<h1>Large headline</h1>') },
  C23: { bad: page('<h1 style="width:200px">Stone courtyards restored by '
    + 'hand</h1>'), good: page('<h1>Stone courtyards</h1>') },
  C24: { bad: page(`<p style="text-transform:uppercase">${LOREM}${LOREM}</p>`),
    good: page(`<p>${LOREM}${LOREM}</p>`) },
  C25: { bad: page('<h1 style="letter-spacing:4px">stone courtyards</h1>'),
    good: page('<h1 style="letter-spacing:-1px">stone courtyards</h1>') },
  C26: { bad: page('<p style="font-family:Arial">System face words</p>'),
    good: page('<p>Brand face words</p>') },
  C27: { bad: page('<h1 style="font-family:F;font-weight:700">Faked bold'
    + '</h1>', "@font-face{font-family:F;src:local('DejaVu Sans');"
    + 'font-weight:400}'), good: page('<h1 style="font-family:F;font-weight:'
    + '400">Real weight</h1>', "@font-face{font-family:F;src:local('DejaVu "
    + "Sans');font-weight:400}") },
  C28: { bad: page('<h1>Courtyards restored<br>slowly by hand<br>now</h1>'),
    good: page('<h1>Stone courtyards</h1>') },
  C30: { bad: page('<h1 style="text-shadow:0 2px 6px #000">Shadowed words'
    + '</h1>'), good: page('<h1>Solid words</h1>') },
  C31: { bad: page(`<p style="color:#d6231f">Red</p><p style="color:#1fa83b">
    Green</p><p style="color:#1f55d6">Blue</p>`),
  good: page('<p style="color:#a8401f">One warm accent</p>') },
  C32: { bad: page('<div style="margin:60px;width:300px;height:120px;'
    + 'box-shadow:0 0 40px rgba(120,40,255,.8)">glow</div>'),
  good: page('<div style="margin:60px;width:300px;height:120px;box-shadow:0 '
    + '8px 30px rgba(20,33,28,.08)">soft</div>') },
  C33: { bad: page('<div style="height:300px;background:linear-gradient('
    + '90deg,#7b2ff7,#e1009f,#00c2ff)"></div>'), good: page(
    '<div style="height:300px;background:linear-gradient(90deg,#14211c,'
    + '#2a4539)"></div>') },
  C34: { bad: page('<p>Words</p>', 'body{background:#fff}'),
    good: page('<p>Words</p>') },
  C38: { bad: page(many(3, () => '<div class="f">Pane</div>'),
    '.f{backdrop-filter:blur(8px);width:300px;height:100px;margin:20px}'),
  good: page('<div class="f">Pane</div>', '.f{backdrop-filter:blur(8px);'
    + 'width:300px;height:100px}') },
  C39: { bad: page('<div style="margin:60px;width:300px;height:100px;'
    + 'box-shadow:0 0 24px rgba(255,190,40,.6)">ringed</div>'),
  good: page('<div style="margin:60px;width:300px;height:100px">plain</div>') },
  ...MORE,
};
