import './base.css';
import './states.css';
import './chrome.css';
import { initLang, initOnly } from './i18n.js';

const PAGES = [
  ['1-type', 'type'], ['2-beats', 'beats'], ['3-screens', 'screens'],
  ['4-states', 'states'], ['5-choreo', 'motion'], ['6-phone', 'phone'],
  ['7-rtl', 'rtl'],
];

export function mount(current) {
  const bar = document.createElement('header');
  bar.className = 'demo-bar';
  const links = PAGES.map(([f, t]) =>
    `<a href="${f}.html"${f === current ? ' aria-current="page"' : ''}>` +
    `${f[0]} ${t}</a>`).join('');
  bar.innerHTML = `<nav aria-label="Demos">${links}</nav>
    <div class="seg" role="group" aria-label="Language">
      <button data-lang="en" aria-pressed="true" lang="en">EN</button>
      <button data-lang="ar" aria-pressed="false" lang="ar">عربي</button>
    </div>`;
  document.body.prepend(bar);
  initLang();
  initOnly();
}
