// Writes en/index.html, ar/index.html and the root redirect.
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { content } from '../src/content.mjs';
import { posterSvg } from './gen-poster.mjs';
import { esc, beat, nums, workSection, rmStory, rosterSection,
  pricesSection }
  from './page-parts.mjs';

const cfg = JSON.parse(readFileSync('site.config.json', 'utf8'));
const signup = process.env.SIGNUP_URL || cfg.signupUrl;
const fontLinks = (c) => {
  const f = c.lang === 'ar'
    ? ['ibm-plex-sans-arabic-arabic-600', 'ibm-plex-sans-arabic-arabic-400',
      'ibm-plex-sans-arabic-latin-600']
    : ['ibm-plex-sans-latin-600', 'ibm-plex-sans-latin-400'];
  return f.map((n) => '<link rel="preload" as="font" type="font/woff2" '
    + `href="/fonts/${n}-normal.woff2" crossorigin>`).join('\n  ');
};

function page(c) {
  const areas = c.areas.map((a) => `<li>${esc(a)}</li>`).join('');
  const beats = c.beats.map((b, i) => beat(b, i, c)).join('');
  return `<!doctype html>
<html lang="${c.lang}" dir="${c.dir}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${esc(c.title)}</title>
  <meta name="description" content="${esc(c.desc)}">
  <meta name="theme-color" content="#10151c">
  <link rel="alternate" hreflang="en" href="${cfg.origin}/en/">
  <link rel="alternate" hreflang="ar" href="${cfg.origin}/ar/">
  <link rel="icon" href="/brand/favicon.svg">
  ${fontLinks(c)}
  <script>var d=document.documentElement;d.classList.add('js');
  try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)
    d.classList.add('rm')}catch(e){}</script>
  <script type="module" src="/src/main.js"></script>
  <noscript><style>.stage{height:auto}.frame{position:relative}
  </style></noscript>
</head>
<body data-signup="${signup}"
 data-cards="${esc(JSON.stringify(c.cards)).replace(/\"/g, '&quot;')}">
<a class="skip" href="#prices">${esc(c.skip)}</a>
<main>
<section class="stage" id="top" aria-label="${esc(c.stageLabel)}">
 <div class="frame">
  <div class="poster" aria-hidden="true">${posterSvg(c)}</div>
  <canvas id="scene" aria-hidden="true"></canvas>
  <div class="scrim" aria-hidden="true"></div>
  <header class="bar">
   <a class="logo" href="/${c.lang}/" aria-label="MubinFlow">
    <img src="/brand/mubinflow-wordmark-paper.svg" alt="MubinFlow"
     width="132" height="18"></a>
   <nav><a class="lang" href="/${c.other}/" hreflang="${c.other}"
    lang="${c.other}">${c.otherLabel}</a></nav>
  </header>
  <div class="copy">
   <div class="beat is-on" data-beat="0">
    <p class="eyebrow">${esc(c.eyebrow)}</p>
    <h1><span>${esc(c.h1a)}</span> <em>${esc(c.h1b)}</em></h1>
    <p class="lede">${esc(c.sub)}</p>
    <div class="cta">
     <a class="btn btn-primary" id="start" href="${signup}">
      <span>${esc(c.start)}</span><svg viewBox="0 0 20 20" width="18"
      height="18" aria-hidden="true"><path d="M4 10h11M11 5l5 5-5 5"
      fill="none" stroke="currentColor" stroke-width="1.8"/></svg></a>
     <a class="btn btn-ghost" href="#prices">${esc(c.prices)}</a>
    </div>
   </div>
   ${beats}
   <div class="beat" data-beat="5" aria-hidden="true">
    <p class="kicker"><span>31</span></p>
    <h2>${esc(c.closeH)}</h2>
    <p class="lede">${esc(c.closeP)}</p>
    <div class="cta"><a class="btn btn-primary" href="${signup}">
     <span>${esc(c.start)}</span></a>
     <a class="btn btn-ghost" href="#prices">${esc(c.prices)}</a></div>
   </div>
  </div>
  ${nums(c)}
  ${workSection(c)}
  <footer class="rail">
   <ul class="areas" aria-label="${esc(c.areasLabel)}">${areas}</ul>
  </footer>
 </div>
</section>
${rmStory(c)}
${rosterSection(c)}
${pricesSection(c, signup)}
</main>
<footer class="foot"><div class="wrap">
 <img src="/brand/mubinflow-wordmark-ink.svg" alt="MubinFlow"
  width="110" height="15"><p>${esc(c.foot)}</p></div></footer>
</body>
</html>
`;
}

for (const l of ['en', 'ar']) {
  mkdirSync(l, { recursive: true });
  writeFileSync(`${l}/index.html`, page(content[l]));
}
writeFileSync('index.html', `<!doctype html><html lang="en"><head>
<meta charset="utf-8"><title>MubinFlow Marketing</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<script>location.replace(/^ar/i.test(navigator.language)
  ?'/ar/':'/en/')</script>
<noscript><meta http-equiv="refresh" content="0;url=/en/"></noscript>
</head><body><a href="/en/">English</a> | <a href="/ar/">العربية</a>
</body></html>
`);
