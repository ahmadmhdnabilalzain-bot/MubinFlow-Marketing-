// Words a search engine reads, a picture and a link that goes elsewhere
// are changes, wherever they show; code that says nothing is not
// (lib/page-seen.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seenOf, seenVerdict } from './lib/page-seen.mjs';
import { build } from './lib/page-seen-testkit.mjs';

const page = (body, css = '') => ({ 'about.html': null,
  'ar/index.html': null, 'index.html': '<!doctype html><meta charset='
  + `"utf-8"><style>${css}</style><h1>Offer</h1>${body}` });
const look = async (body, css) => seenOf(build(page(body, css)));
const unseen = (name, before, after, css) => test(`code only: ${name}`,
  async () => {
    const [a, b] = [await look(before, css), await look(after, css)];
    assert.ok(a.mark && b.mark, a.cannot ?? b.cannot);
    assert.equal(seenVerdict(a, b), 'code');
  });
const seen = (name, before, after, css) => test(`changed: ${name}`,
  async () => {
    const [a, b] = [await look(before, css), await look(after, css)];
    assert.equal(seenVerdict(a, b), 'changed', b.cannot);
  });

seen('white text on white', '<p style="color:#fff">one</p>',
  '<p style="color:#fff">two</p>');
seen('text of no size', '<p style="font-size:0">one</p>',
  '<p style="font-size:0">two</p>');
const OFF = '<p style="position:absolute;left:-9999px">';
seen('text off the screen', `${OFF}one</p>`, `${OFF}two</p>`);
const CLIP = '<p style="position:absolute;width:1px;height:1px;'
  + 'overflow:hidden;clip:rect(0 0 0 0)">';
seen('text clipped to a point', `${CLIP}one</p>`, `${CLIP}two</p>`);
unseen('an outside script that never loads', '',
  '<script src="https://example.invalid/a.js"></script>');
seen('an outside pixel of no size', '',
  '<img src="https://example.invalid/p.gif" width="0" height="0" alt="">');
unseen('a link written another way', '<a href="c.html">Go</a>',
  '<a href="./c.html">Go</a>');

const DET = (to) => `<details><summary>More</summary><a href="${to}">Go</a>`
  + '</details>';
seen('a link target inside closed details', DET('a.html'), DET('b.html'));
const MENU = (to) => `<div class="m">Menu<span><a href="${to}">Go</a></span>`
  + '</div>';
seen('a link target inside a hover menu', MENU('a.html'), MENU('b.html'),
  '.m span{display:none}.m:hover span{display:block}');
seen('a form that posts elsewhere', '<form action="/a"><button>Go</button>'
  + '</form>', '<form action="/b"><button>Go</button></form>');
seen('words only a screen reader says',
  '<img src="x.png" alt="one" width="9">',
  '<img src="x.png" alt="two" width="9">');

seen('a picture shown only on a width no picture is taken at', ...[
  '<p>A</p>', '<p>A</p><img src="two.png">'],
  'img{display:none}@media (min-width:550px) and (max-width:700px)'
  + '{img{display:block}}');
