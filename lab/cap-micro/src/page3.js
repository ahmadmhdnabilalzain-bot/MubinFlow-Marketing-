import './tokens.css';
import './base.css';
import './controls.css';
import './controls2.css';
import './page3.css';
import { enter } from './enter.js';
import './cursor.css';
import { initCursor } from './cursor.js';
import { initLight } from './light.js';
import { motionPreview } from './preview.js';
import { statefulButton } from './stateful-button.js';
import { reduced, wait } from './motion.js';
import { path } from './curve.js';
import { meter, block } from './inp-meter.js';

initLight();
motionPreview();
enter();
initCursor();

const ROWS = [
  ['--t-press', 'Press down, release', 'Pressed depth, thumb stretch'],
  ['--t-hover', 'Hover, focus, colour', 'Light, link underline, nav'],
  ['--t-state', 'State change', 'Field border, tab, success fill'],
  ['--t-enter', 'Element enters', 'Card light, tile reflow, panel in'],
  ['--t-route', 'Route or shared element', 'Tile to detail, page body'],
];
const CURVES = [
  ['--ease-out', 'ease-out', 'Entrances, hover. Stripe 0.3 s'],
  ['--ease-io', 'ease-in-out', 'Exits, slides. Apple 0.32 s'],
  ['--spring-snap', 'spring snap', '520 / 34, no wobble'],
  ['--spring-soft', 'spring soft', '260 / 26, moves'],
  ['--spring-pop', 'spring pop', '700 / 22, overshoot'],
];
const tok = (n) => getComputedStyle(document.documentElement)
  .getPropertyValue(n).trim();
const ms = (v) => parseFloat(v);

function table() {
  const body = document.querySelector('#scale tbody');
  body.innerHTML = ROWS.map(([name, use, where]) => `<tr data-t="${name}">
    <td><code>${name}</code></td><td><strong>${ms(tok(name))} ms</strong>
    </td><td>${use}</td><td class="hide-sm">${where}</td>
    <td><span class="track"><i></i></span></td></tr>`).join('');
}

async function play() {
  const rm = reduced();
  document.querySelectorAll('#scale tr[data-t]').forEach((row) => {
    const bar = row.querySelector('.track');
    bar.toggleAttribute('data-reduced', rm);
    const t = ms(tok(row.dataset.t));
    bar.style.setProperty('--w', 0);
    bar.animate({ '--w': [0, 1] }, { duration: t, fill: 'forwards',
      easing: tok('--ease-out') });
  });
}

function curves() {
  document.querySelector('#curves').innerHTML = CURVES.map(
    ([name, label, note]) => `<div class="curve"><svg viewBox="0 0 120 64"
    aria-hidden="true"><path class="base" d="M0 52H120M0 12H120"/>
    <path d="${path(tok(name))}"/></svg><b>${label}</b>
    <span>${note}</span></div>`).join('');
}

table(); curves();
document.querySelector('#replay').addEventListener('click', play);
meter(document.querySelector('#inp'), document.querySelector('#seen'));
document.querySelector('#block').addEventListener('click', () => block(320));
statefulButton(document.querySelector('#demo'), () => wait(900));
window.__ready = true;
