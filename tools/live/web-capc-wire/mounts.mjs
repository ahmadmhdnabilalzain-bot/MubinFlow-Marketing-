// One mount of every fx block, written the way the maker is told to
// write it (W-CAPC-WIRE): the client's own words are the content, the
// pictures are files of the order. `bad` is a prop the assembler must
// refuse in words. The words are a fictional UAE roastery's, not a
// client's.
import { DRAWN_BLOCKS } from '../../lib/drawn-objects.mjs';

export const FILES = ['media/shop.png', 'media/roast.png',
  'media/cup.png'];
const IMG = (f, alt) => `<img src="${f}" alt="${alt}" width="600" `
  + `height="400" style="max-width:100%;height:auto">`;
const fig = (f, alt) => `<figure>${IMG(f, alt)}<figcaption>${alt}`
  + '</figcaption></figure>';
const PANEL = (t, b) => `<div class="fx-panel"><button type="button">${t}`
  + `</button><div class="fx-body"><p>${b}</p></div></div>`;
const TALL = 'min-height:320px;padding:1.5rem;';

export const MOUNTS = {
  'bg-liquid': { props: { kind: 'ferro' }, bad: { kind: 'plasma' },
    style: `${TALL}color:#f0ece4;background:#1a1612`,
    inner: '<h2>Roasted on Thursday</h2><p>Small batches, Al Quoz.</p>' },
  'bg-retro': { props: { kind: 'dither' }, bad: { kind: 'rain' },
    style: `${TALL}color:#f0ece4;background:#1a1612`,
    inner: '<h2>Roast log</h2><p>Batch 41, light roast, Ethiopia.</p>' },
  'cursor-image': { props: { mode: 'trail' }, bad: { cap: 40 },
    style: TALL,
    inner: `${IMG('media/shop.png', 'The roastery front')}${
      IMG('media/roast.png', 'Beans in the cooling tray')}${
      IMG('media/cup.png', 'A cupping bowl')}` },
  'gallery-fx': { props: { mode: 'masonry' }, bad: { mode: 'carousel' },
    style: 'padding:1rem',
    inner: `${fig('media/shop.png', 'The roastery front')}${
      fig('media/roast.png', 'Beans in the cooling tray')}${
      fig('media/cup.png', 'A cupping bowl')}` },
  'electric': { props: { kind: 'bolt' }, bad: { kind: 'plasma' },
    style: `${TALL}color:#f4f6f8;background:#1a1612`,
    inner: '<h2>Open all night</h2><p>Charging bays, Al Quoz.</p>' },
  'globe': { props: { lang: 'en' }, bad: { lang: 'fr' },
    style: `${TALL}color:#f0ece4;background:#1a1612`,
    inner: '<p>We ship across all seven emirates.</p>' },
  'glow-surfaces': { props: { mode: 'spotlight' }, bad: { glow: 'gold' },
    style: 'padding:2rem;border-radius:12px',
    inner: '<h3>Saturday cupping</h3><p>Eight seats, ten in the '
      + 'morning.</p>' },
  'micro-tactile': { props: { mode: 'hold', href: 'cupping.html' },
    bad: { ms: 90000 }, style: 'padding:1rem',
    inner: '<p>Hold to book a Saturday seat</p>' },
  'nav-fx': { props: { mode: 'dock' }, bad: { max: 9 },
    style: 'padding:1rem',
    inner: '<a href="#roast">The roast</a> <a href="#club">The club</a> '
      + '<a href="#cupping">Cupping</a>' },
  'paper-fx': { props: { mode: 'flip' }, bad: { ms: 5 },
    style: 'height:160px;width:280px',
    inner: '<div data-face="front"><p>Ethiopia, light roast</p></div>'
      + '<div data-face="back"><p>Notes of jasmine and peach.</p></div>' },
  'site-utils': { props: { mode: 'progress', colour: '#8a4b0f' },
    bad: { colour: 'red' }, style: 'padding:0',
    inner: '<p>Reading progress</p>' },
  'text-cycle': { props: { duration: 1200 }, bad: { duration: 5 },
    style: 'padding:1rem',
    inner: '<h2>Roasted fresh every Thursday</h2>' },
  'text-gl': { props: { mode: 'ascii' }, bad: { mode: 'matrix' },
    style: 'padding:1rem;font-size:48px',
    inner: '<h2>Marsa</h2>' },
  'text-glyph': { props: { mode: 'outline' }, bad: { mode: 'glitch' },
    style: 'padding:1rem;font-size:48px',
    inner: '<h2>Roasted on Thursday</h2>' },
  'text-marks': { props: { mode: 'mark' }, bad: { kind: 'wavy' },
    style: 'padding:1rem',
    inner: '<p>Every bag is <em>roasted on Thursday</em> and shipped '
      + '<em>within a day</em>.</p>' },
  'text-swap': { props: { mode: 'rotate' }, bad: { dwell: 10 },
    style: 'padding:1rem;font-size:32px',
    inner: '<ul><li>Roasted on Thursday</li><li>Shipped on Friday</li>'
      + '<li>Brewed on Saturday</li></ul>' },
  'webcam-grid': { props: { lang: 'en' }, bad: { lang: 'de' },
    style: 'padding:1rem',
    inner: '<p>See yourself as a grid of squares. Your camera starts '
      + 'only when you press the button.</p>' },
  'lanyard': { props: { links: 4 }, bad: { links: 40 },
    style: 'min-height:480px;padding:1rem',
    inner: '<p>Layla Al Mansoori</p><p>Events Lead</p>'
      + '<p>Marsa Roasters, Dubai</p>' },
  'path-scrub': { props: { weight: 2 }, bad: { colour: 'gold' },
    style: 'padding:1rem',
    inner: '<section style="min-height:180px"><h3>Roast</h3><p>Thursday'
      + '.</p></section><section style="min-height:180px"><h3>Ship</h3>'
      + '<p>Friday.</p></section><section style="min-height:180px">'
      + '<h3>Brew</h3><p>Saturday.</p></section>' },
};
// drawn blocks keep their mount for the refusal test; no page takes them
export const IDS = Object.keys(MOUNTS).filter((id) => !DRAWN_BLOCKS[id]);

const attr = (o) => JSON.stringify(o).replace(/'/g, '&#39;');
export const mountOf = (id, over = {}) => {
  const m = MOUNTS[id];
  return `<div data-mf-block="${id}" data-mf-props='${attr(
    { ...m.props, ...over })}' style="${m.style}">${m.inner}</div>`;
};
export const pageOf = (ids, extra = '') => '<!doctype html>\n'
  + '<html lang="en" dir="ltr"><head><meta charset="utf-8">'
  + '<meta name="viewport" content="width=device-width,initial-scale=1">'
  + '<title>Marsa Roasters</title></head><body style="margin:0;'
  + 'font:18px/1.5 system-ui"><h1>Marsa Roasters</h1>'
  + `${ids.map((i) => mountOf(i)).join('\n')}${extra}</body></html>`;
