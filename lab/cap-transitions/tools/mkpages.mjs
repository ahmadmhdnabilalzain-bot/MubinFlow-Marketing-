// Generates the six plain HTML pages (vt/ and taxi/) from shared data.
import { mkdirSync, writeFileSync } from 'node:fs';
import { ROUTES, BRAND } from '../shared/routes.js';
import { mainHtml } from '../shared/content.js';

const file = (slug) => (slug ? `${slug}.html` : 'index.html');

/** Keeps generated files within 80 columns: break between tags, then
 *  at spaces. Whitespace there is insignificant in this markup. */
function wrap(html) {
  return html.replace(/></g, '>\n<').split('\n').flatMap((line) => {
    const out = [];
    let cur = '';
    for (const w of line.split(' ')) {
      if (cur && (cur + ' ' + w).length > 80) { out.push(cur); cur = w; }
      else cur = cur ? `${cur} ${w}` : w;
    }
    return [...out, cur];
  }).join('\n');
}

function chrome(variant, r) {
  const cur = (x) => (x.key === r.key ? ' aria-current="page"' : '');
  const nav = ROUTES.map((x) => `<a data-nav="${x.key}" `
    + `href="./${file(x.slug)}"${cur(x)}>${x.no} ${x.label}</a>`).join('');
  const body = mainHtml(r.key, (k) => `./${file(k === 'home' ? '' : k)}`);
  const cls = r.tall ? ' class="tall"' : '';
  const open = `<main id="main" tabindex="-1"${cls}`;
  const main = variant === 'taxi'
    ? `<div data-taxi>${open} data-taxi-view>${body}</main></div>`
    : `${open}>${body}</main>`;
  return `<a class="skip" href="#main">Skip to content</a>
<canvas id="scene" aria-hidden="true"></canvas>
<audio id="bed" src="/audio/bed.wav" loop preload="none"></audio>
<header class="bar"><a class="brand" href="./index.html">${BRAND}</a>
<nav class="menu" aria-label="Main">${nav}</nav>
<button class="snd" type="button" aria-pressed="false">
<span data-label>Sound off</span></button></header>
${main}
<div class="hud" id="hud" aria-hidden="true"></div>`;
}

function page(variant, r) {
  const extra = `<link rel="stylesheet" href="./${variant}.css">`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script>document.documentElement.classList.add("js")</script>
<title>${r.title} · ${BRAND}</title>
<meta name="description" content="${r.lede}">
<link rel="stylesheet" href="../shared/styles.css">
${extra}
</head>
<body>
${chrome(variant, r)}
<script type="module" src="./${variant}.js"></script>
</body>
</html>
`;
}

for (const variant of ['vt', 'taxi']) {
  mkdirSync(variant, { recursive: true });
  for (const r of ROUTES) {
    writeFileSync(`${variant}/${file(r.slug)}`, wrap(page(variant, r)) + '\n');
  }
}
console.log('pages written');
