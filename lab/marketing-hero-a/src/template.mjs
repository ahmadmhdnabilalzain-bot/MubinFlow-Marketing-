// Builds the static HTML for one language. Text is in the HTML, so the
// first paint never waits for script.
import { SIGNUP_URL } from './content.mjs';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function header(c) {
  return `<header class="bar">
  <a class="brand" href="/${c.lang}/" aria-label="MubinFlow">
    <img src="/brand/mubinflow-wordmark-paper.svg" width="144" height="20"
      alt="MubinFlow"></a>
  <nav class="bar-nav">
    <a class="lang" href="/${c.other}/" lang="${c.other}"
      hreflang="${c.other}" aria-label="${c.langLabel}">${c.otherLabel}</a>
    <a class="btn btn-sm" href="${SIGNUP_URL}" data-signup>${c.start}</a>
  </nav>
</header>`;
}

function poster(c) {
  const t = c.tex;
  return `<div class="poster" aria-hidden="true">
  <div class="p-card p-search"><i></i><b>${esc(t.q)}</b><u></u><u></u></div>
  <div class="p-card p-ad"><b>${esc(t.ad.replace('|', ' '))}</b><span>${esc(t.adCta)}</span></div>
  <div class="p-card p-post"><i></i><b>${esc(t.post.replace('|', ' '))}</b></div>
  <div class="p-stamp"><span>${esc(c.stamp)}</span></div>
</div>`;
}

function hero(c) {
  return `<section class="chap chap-hero" data-i="0">
  <div class="copy">
    <p class="eyebrow">${c.eyebrow}</p>
    <h1><span>${c.h1a}</span> <span class="h1b">${c.h1b}</span></h1>
    <p class="tagline">${c.tagline}</p>
    <p class="lead">${c.lead}</p>
    <div class="actions">
      <a class="btn" href="${SIGNUP_URL}" data-signup>${c.start}</a>
      <a class="btn btn-ghost" href="#prices">${c.prices}</a>
    </div>
    <p class="price-note">${c.priceNote}</p>
  </div>
</section>`;
}

function chapter(c, ch, i) {
  const n = String(i + 1).padStart(2, '0');
  return `<section class="chap chap-piece" data-i="${i}">
  <div class="copy card">
    <p class="num">${n}</p>
    <h2>${ch.tag}</h2>
    <p>${ch.text}</p>
    <ul class="items">${ch.items.map((x) => `<li>${x}</li>`).join('')}</ul>
    <p class="chip"><span></span>${c.approved}</p>
  </div>
</section>`;
}

function closing(c) {
  return `<section class="chap chap-close" data-i="5">
  <div class="copy">
    <h2>${c.closeH}</h2>
    <p class="tagline">${c.tagline}</p>
    <p class="lead">${c.closeP}</p>
    <div class="actions">
      <a class="btn" href="${SIGNUP_URL}" data-signup>${c.start}</a>
      <a class="btn btn-ghost" href="#prices">${c.prices}</a>
    </div>
  </div>
</section>`;
}

function prices(c) {
  const rows = c.rows.map(([name, v, k]) => `<li><span>${name}</span>
    <b><small>AED</small> <bdi>${v}</bdi></b>
    <em>${k === 'm' ? c.perMonth : c.once}</em></li>`).join('\n');
  return `<section class="prices" id="prices">
  <h2>${c.pricesH}</h2>
  <p class="sub">${c.pricesSub}</p>
  <ul class="plist">${rows}</ul>
  <p class="sub">${c.adNote}</p>
  <a class="btn" href="${SIGNUP_URL}" data-signup>${c.start}</a>
</section>
<footer class="foot">
  <img src="/brand/mubinflow-wordmark-paper.svg" width="120" height="17"
    alt="MubinFlow">
</footer>`;
}

export function page(c) {
  const fontKey = c.lang === 'ar' ? 'arabic-arabic' : 'latin';
  const chapters = c.chapters.map((ch, i) => chapter(c, ch, i + 0));
  const cfg = JSON.stringify({ lang: c.lang, dir: c.dir,
    stamp: c.stamp, hudOf: c.hudOf, tex: c.tex,
    tags: c.chapters.map((x) => x.tag) });
  return `<!doctype html>
<html lang="${c.lang}" dir="${c.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${c.title}</title>
<meta name="description" content="${c.desc}">
<meta name="theme-color" content="#10151c">
<link rel="icon" href="/brand/favicon.svg" type="image/svg+xml">
<link rel="alternate" hreflang="en" href="/en/" vite-ignore>
<link rel="alternate" hreflang="ar" href="/ar/" vite-ignore>
<link rel="preload" as="font" type="font/woff2" crossorigin
  href="/fonts/ibm-plex-sans-${fontKey}-600-normal.woff2">
<link rel="stylesheet" href="/src/css/base.css">
<link rel="stylesheet" href="/src/css/hero.css">
<link rel="stylesheet" href="/src/css/sections.css">
</head>
<body>
<noscript><style>.stage{position:absolute;height:100svh}
.track{pointer-events:auto}
.chap-piece,.chap-close{background:var(--ink)}</style></noscript>
<a class="skip" href="#main">${c.skip}</a>
${header(c)}
<div class="stage" id="stage" aria-hidden="true">
  ${poster(c)}
  <canvas id="gl"></canvas>
  <div class="hud" id="hud"><span id="hud-n">01</span>
    <span class="hud-of">/ 05</span>
    <span id="hud-t">${c.chapters[0].tag}</span>
  </div>
</div>
<main id="main" class="track" data-cfg='${esc(cfg).replace(/'/g, '&#39;')}'>
${hero(c)}
${chapters.slice(1).join('\n')}
${closing(c)}
</main>
${prices(c)}
<script type="module" src="/src/boot.js"></script>
</body>
</html>
`;
}
