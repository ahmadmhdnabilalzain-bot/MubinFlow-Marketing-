// The order's page for the owner, one file to open on a phone: the
// three directions moving, in light or dark, beside the app today; and
// later the finished screens. Each direction runs in a sealed frame.
import fs from 'node:fs';
import path from 'node:path';
import { themed } from './comp-checks.mjs';
import { directionsOf } from './directions.mjs';
import { withShaders } from './library.mjs';
import { dirOf, lastOf, load } from './order.mjs';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const picture = (dir, f) => `data:image/jpeg;base64,${fs.readFileSync(
  path.join(dir, f)).toString('base64')}`;

const STYLE = `:root{color-scheme:dark}
body{margin:0;background:#10151c;color:#f4f6f8;font:16px/1.5 system-ui}
main{max-width:1280px;margin:0 auto;padding:20px 16px 60px}
h1{font-size:26px}h2{font-size:20px;margin:32px 0 4px}
p{margin:4px 0 10px;color:#c9d1dc}
.row{display:flex;flex-wrap:wrap;gap:24px;justify-content:center}
.card{width:min(390px,100%)}
iframe{width:100%;height:700px;border:1px solid #2c3542;border-radius:28px;
background:#fff}
button{min-height:44px;min-width:88px;margin:0 8px 10px 0;border-radius:22px;
border:1px solid #5b6471;background:transparent;color:inherit;font:inherit}
button[aria-pressed=true]{background:#f4f6f8;color:#10151c}
img{max-width:100%;border-radius:20px;border:1px solid #2c3542}
.scroll{display:flex;gap:12px;overflow-x:auto;padding-bottom:10px}
.scroll figure{flex:0 0 min(300px,80vw);margin:0}
figcaption{font-size:13px;color:#c9d1dc}`;

// a hidden phone has no size, so what it drew is drawn again when shown
const SWITCH = `document.querySelectorAll('[data-set]').forEach(function(b){
b.addEventListener('click',function(){var card=b.closest('.card');
card.querySelectorAll('[data-set]').forEach(function(x){
x.setAttribute('aria-pressed',String(x===b))});
card.querySelectorAll('iframe').forEach(function(f){
var was=f.hidden;
f.hidden=f.getAttribute('data-theme')!==b.getAttribute('data-set');
if(was&&!f.hidden)f.srcdoc=f.srcdoc})})});`;

async function card(dir, d) {
  const html = fs.readFileSync(path.join(dir, d.file), 'utf8');
  const frames = [];
  for (const t of ['dark', 'light']) {
    frames.push(`<iframe sandbox="allow-scripts" loading="lazy" title="`
      + `Direction ${esc(d.id.toUpperCase())}, ${t}" data-theme="${t}"${
        t === 'light' ? ' hidden' : ''} srcdoc="${esc(await withShaders(
        themed(html, t)))}"></iframe>`);
  }
  return `<section class="card"><h2>${esc(d.id.toUpperCase())}. ${
    esc(d.name)}</h2><p>${esc(d.idea)}</p>`
    + '<button type="button" data-set="dark" aria-pressed="true">Dark'
    + '</button><button type="button" data-set="light" aria-pressed="false">'
    + `Light</button>${frames.join('')}</section>`;
}

const strip = (dir, shots) => `<div class="scroll">${shots.map((s) => (
  `<figure><img alt="${esc(s.label)}" src="${picture(dir, s.file)}">`
  + `<figcaption>${esc(s.label)}</figcaption></figure>`)).join('')}</div>`;

/** The finished screens, once the order has made them. */
function finished(dir, order) {
  const shots = lastOf(order, 'app-judging')?.shown;
  if (shots && !order.signed.includes('app-judging')) return '';
  if (!shots) return '';
  return `<h2>The finished screens</h2>${strip(dir, shots)}<p>Say yes to `
    + 'these screens, or name the one to change.</p>';
}

/** Writes page/index.html of the order; returns its path. */
export async function writePage(file) {
  const dir = dirOf(file);
  const order = load(file);
  const picked = lastOf(order, 'app-pick')?.pick;
  const cards = [];
  for (const d of directionsOf(file)) cards.push(await card(dir, d));
  const before = JSON.parse(fs.readFileSync(path.join(dir, 'docs',
    'app-read.json'), 'utf8')).before.map((b) => ({ file: b.file,
    label: b.screen }));
  const html = '<!doctype html><html lang="en" dir="ltr"><head>'
    + '<meta charset="utf-8"><meta name="viewport" content="width=device-'
    + 'width,initial-scale=1"><meta name="robots" content="noindex">'
    + `<title>The app's new look</title><style>${STYLE}</style></head><body>`
    + `<main><h1>The app's new look</h1>${finished(dir, order)}<p>${picked
      ? `You picked direction ${esc(picked.toUpperCase())}.`
      : 'Three directions. Scroll inside each phone. Answer with A, B or C.'}`
    + `</p><div class="row">${cards.join('')}</div><h2>The app today</h2>${
      strip(dir, before)}</main><script>${SWITCH}</script></body></html>`;
  const out = path.join(dir, 'page', 'index.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  return out;
}
