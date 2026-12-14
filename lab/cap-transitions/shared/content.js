import { ROUTES } from './routes.js';

const byKey = Object.fromEntries(ROUTES.map((r) => [r.key, r]));
const style = (r) => `--c0:${r.palette[0]};--c1:${r.palette[1]}`;

const CARDS = [
  ['Gulf Lines', 'Brand film', 'home'],
  ['Souq Notes', 'Product site', 'work'],
  ['Majlis Audio', 'Sound identity', 'contact'],
];

/** Inner HTML of <main>. `href(slug)` lets each variant set its URLs. */
export function mainHtml(key, href) {
  const r = byKey[key];
  const head = `<h1>${r.h1}</h1><p class="lede">${r.lede}</p>`;
  if (key === 'home') {
    return `${head}<a class="card" href="${href('work')}" data-feature>
  <div class="thumb" data-morph style="${style(byKey.work)}"></div>
  <h2>Featured: Souq Notes</h2><span>Open the work page</span></a>`;
  }
  if (key === 'work') {
    return `<div class="thumb banner" data-morph style="${style(r)}"></div>
${head}<div class="grid">${CARDS.map(([t, k, p]) => `<div class="card">
  <div class="thumb" style="${style(byKey[p])}"></div>
  <h2>${t}</h2><span>${k}</span></div>`).join('')}</div>`;
  }
  return `${head}<dl class="facts"><dt>Studio</dt><dd>Atelier Demo, Dubai</dd>
<dt>Email</dt><dd><a href="mailto:hello@example.com">hello@example.com</a></dd>
<dt>Hours</dt><dd>Sun to Thu, 9:00 to 18:00 GST</dd></dl>`;
}
