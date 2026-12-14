// Generates the six plain HTML pages (vt/ and taxi/) from shared data.
import { mkdirSync, writeFileSync } from 'node:fs';
import { ROUTES, BRAND } from '../shared/routes.js';
import { mainHtml } from '../shared/content.js';

const file = (slug) => (slug ? `${slug}.html` : 'index.html');

function chrome(variant, r) {
  const nav = ROUTES.map((x) => `<a data-nav="${x.key}" href="./${file(x.slug)}"`
    + `${x.key === r.key ? ' aria-current="page"' : ''}>${x.label}</a>`).join('');
  const body = mainHtml(r.key, (s) => `./${file(s === 'home' ? '' : s)}`);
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
  const extra = variant === 'vt'
    ? '<link rel="stylesheet" href="./vt.css">' : '<link rel="stylesheet" href="./taxi.css">';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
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
  for (const r of ROUTES) writeFileSync(`${variant}/${file(r.slug)}`, page(variant, r));
}
console.log('pages written');
