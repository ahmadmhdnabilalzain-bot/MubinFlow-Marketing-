import { ROUTES } from './routes.js';

const byKey = Object.fromEntries(ROUTES.map((r) => [r.key, r]));

const PROJECTS = [
  ['01', 'Gulf Lines', 'Brand film', '2025'],
  ['02', 'Souq Notes', 'Product site', '2025'],
  ['03', 'Majlis Audio', 'Sound identity', '2024'],
];

/** Inner HTML of <main>. `href(key)` lets each variant set its URLs. */
export function mainHtml(key, href) {
  const r = byKey[key];
  const top = `<p class="kicker fade">${r.no} / ${r.label}</p>
<h1 data-split>${r.h1}</h1>
<p class="lede fade">${r.lede}</p>`;
  if (key === 'home') {
    return `${top}
<a class="more fade" href="${href('work')}"><span>See the work</span>
<i class="arrow" aria-hidden="true">→</i></a>`;
  }
  if (key === 'work') {
    return `${top}
<ol class="index">${PROJECTS.map(([n, t, k, y]) => `<li class="row">
<span class="rule"></span><span class="no fade">${n}</span>
<span class="ttl fade">${t}</span><span class="kind fade">${k}</span>
<span class="yr fade">${y}</span></li>`).join('')}</ol>`;
  }
  return `${top}
<a class="mail fade" href="mailto:hello@example.com"><span>
hello@example.com</span></a>
<dl class="facts fade"><dt>Studio</dt><dd>Atelier Demo, Dubai</dd>
<dt>Hours</dt><dd>Sun to Thu, 9:00 to 18:00 GST</dd></dl>`;
}
