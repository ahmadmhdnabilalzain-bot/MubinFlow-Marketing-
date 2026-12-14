// Builds the static HTML for /en/ and /ar/ from the data files, so the
// words are in the first response (the text is the LCP) and a new sector
// needs only a new entry in src/data/sectors.js.
import { mkdirSync, writeFileSync } from 'node:fs';
import { SECTORS } from '../src/data/sectors.js';
import { SECTOR_COPY, UI } from '../src/data/copy.js';
import { ordered } from '../src/layout.js';
import { glyphIcon } from '../src/poster.js';

const MARKETING_START_URL = process.env.MARKETING_START_URL
  || 'https://marketing.mubinflow.ae/';
const URLS = { MARKETING_START_URL };
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const sectors = ordered(SECTORS);
const liveOnes = sectors.filter((s) => s.status === 'live');
const soonOnes = sectors.filter((s) => s.status !== 'live');

function hrefOf(s) {
  return s.url ? URLS[s.url] : '#access';
}

function fullName(t, c) {
  return `<span class="brand" dir="ltr">${t.brand}</span>`
    + `<span class="sep"> - </span><span class="sec">${esc(c.name)}</span>`;
}

function action(t, s, extra = '') {
  const label = t.actions[s.action];
  const ext = s.url ? ' rel="noopener"' : '';
  const attr = s.url ? '' : ` data-product="${s.id}"`;
  return `<a class="btn ${s.status}${extra}" href="${hrefOf(s)}"${attr}`
    + `${ext}><span>${label}</span><i aria-hidden="true"></i></a>`;
}

function poster(t, lang) {
  const src = `<source media="(min-aspect-ratio: 1/1) and `
    + `(min-width: 900px)" srcset="/poster/${lang}-wide.webp">`;
  return `<div class="poster"><picture>${src}`
    + `<img src="/poster/${lang}-tall.webp" alt="${t.posterLabel}" `
    + `loading="lazy" decoding="async"></picture></div>`;
}

function hero(t, copy, lang) {
  const ctas = sectors.filter((s) => s.status === 'live').map((s, n) => {
    const style = n === 0 ? 'live' : 'ghost';
    return `<li><p class="who">${fullName(t, copy[s.id])}</p>`
      + `<a class="btn ${style}" href="${hrefOf(s)}"`
      + `${s.url ? ' rel="noopener"' : ` data-product="${s.id}"`}>`
      + `<span>${t.actions[s.action]}</span><i aria-hidden="true"></i></a>`
      + `</li>`;
  });
  return `<section class="hero" id="top" data-chapter="0">`
    + `<div class="hero-copy"><p class="eyebrow">${t.eyebrow}</p>`
    + `<h1>${t.h1}</h1><p class="lead">${t.lead}</p>`
    + `<ul class="cta">${ctas.join('')}</ul></div>`
    + `<p class="cue"><span>${t.cue}</span><i aria-hidden="true"></i></p>`
    + `</section>`;
}

function shot(t, s) {
  if (!s.shot) return '';
  return `<figure class="shot" tabindex="0"><div class="chrome">`
    + `<i></i><i></i><i></i></div><img src="/product/${s.shot}.webp" `
    + `alt="${t.shotAlt}" width="1224" height="760" loading="lazy" `
    + `decoding="async"><figcaption>${t.shotCap}</figcaption>`
    + `</figure>`;
}

function panel(t, copy, s, i) {
  const c = copy[s.id];
  const num = String(i + 1).padStart(2, '0');
  const status = s.status === 'live' ? t.live : t.soon;
  const cls = `${s.status}${s.shot ? ' has-shot' : ''}`;
  return `<section class="panel ${cls}" id="s-${s.id}" `
    + `data-chapter="${i + 1}" data-sector="${s.id}">`
    + `<div class="card"><p class="kicker"><span class="num">${num}</span>`
    + `<span class="status ${s.status}">${status}</span></p>`
    + `${glyphIcon(s.form, s.status)}`
    + `<h2>${fullName(t, c)}</h2><p class="line">${esc(c.line)}</p>`
    + `${shot(t, s)}${action(t, s)}</div></section>`;
}

function soonPanel(t, copy, n) {
  const items = soonOnes.map((s) => `<li data-sector="${s.id}">`
    + `<span>${fullName(t, copy[s.id])}</span>`
    + `</li>`);
  return `<section class="panel soon" id="soon" data-chapter="${n + 1}">`
    + `<div class="card"><p class="kicker"><span class="num">`
    + `${String(n + 1).padStart(2, '0')}</span>`
    + `<span class="status soon">${t.soon}</span></p>`
    + `<h2>${t.soonTitle}</h2><ul class="names">${items.join('')}</ul>`
    + `</div></section>`;
}

function closing(t, n) {
  return `<section class="panel close" data-chapter="${n + 1}">`
    + `<p class="mega" aria-hidden="true" dir="ltr">${t.mega[0]}`
    + `<b>${t.mega[1]}</b></p>`
    + `<div class="card wide"><h2>${t.closeTitle}</h2>`
    + `<p class="line">${t.closeLine}</p>`
    + `<a class="btn live" href="#access"><span>${t.closeAction}</span>`
    + `<i aria-hidden="true"></i></a></div></section>`;
}

function listing(t, copy) {
  const rows = sectors.map((s) => {
    const c = copy[s.id];
    const st = s.status === 'live' ? t.live : t.soon;
    const live = s.status === 'live';
    return `<li class="row ${s.status}">${glyphIcon(s.form, s.status)}`
      + `<div><h3>${fullName(t, c)}</h3>`
      + `${live ? `<p>${esc(c.line)}</p>` : ''}</div>`
      + `<span class="status ${s.status}">${st}</span>`
      + `${live ? action(t, s) : ''}</li>`;
  });
  const opts = liveOnes.map((s) => `<option value="${s.id}">${t.brand} - `
    + `${esc(copy[s.id].name)}</option>`);
  return `<section class="index" id="family"><div class="wrap">`
    + `<h2>${t.listTitle}</h2><p class="lead">${t.listLead}</p>`
    + `<ul class="rows">${rows.join('')}</ul>`
    + `<form class="access" id="access" novalidate>`
    + `<h3>${t.formTitle}</h3><p>${t.formLead}</p><div class="fields">`
    + `<label>${t.fName}<input name="name" autocomplete="name"></label>`
    + `<label>${t.fEmail}<input name="email" type="email" dir="ltr" `
    + `autocomplete="email"></label>`
    + `<label>${t.fCompany}<input name="company" `
    + `autocomplete="organization"></label>`
    + `<label>${t.fProduct}<select name="product"><option value="">`
    + `${t.fAny}</option>${opts.join('')}</select></label></div>`
    + `<button class="btn live" type="submit"><span>${t.fSend}</span>`
    + `<i aria-hidden="true"></i></button>`
    + `<p class="note" data-note hidden>${t.formPreview}</p></form>`
    + `</div></section>`;
}

function page(lang) {
  const t = UI[lang];
  const copy = SECTOR_COPY[lang];
  const railIds = ['top', ...liveOnes.map((s) => `s-${s.id}`), 'soon'];
  const rail = railIds.map((id, i) => {
    const nm = i === 0 ? t.brand : id === 'soon' ? t.soon
      : esc(copy[id.slice(2)].name);
    return `<a href="#${id}" data-dot="${i}"><span>${nm}</span></a>`;
  });
  const panels = liveOnes.map((s, i) => panel(t, copy, s, i));
  panels.push(soonPanel(t, copy, liveOnes.length));
  return `<!doctype html>
<html lang="${t.lang}" dir="${t.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t.title}</title>
<meta name="description" content="${t.description}">
<meta name="theme-color" content="#10151c">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/brand/favicon.svg" type="image/svg+xml">
<script>if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
document.documentElement.classList.add('js')</script>
<noscript><style>.poster{display:block}</style></noscript>
<script type="module" src="/src/entry-${lang}.js"></script>
</head>
<body>
<a class="skip" href="#family">${t.skip}</a>
<header class="bar"><a class="logo" href="/${lang}/" aria-label="${
  t.brand}"><img src="/brand/mubinflow-wordmark-paper.svg" alt="${
  t.brand}" width="150" height="21"></a><nav><a href="#family">${
  t.nav}</a><a class="lang" lang="${t.other.code}" hreflang="${
  t.other.code}" href="/${t.other.code}/">${t.other.label}</a></nav>
</header>
<div class="stage" aria-hidden="true">
${poster(t, lang)}<canvas id="world"></canvas>
<div class="tags" id="tags"></div><div class="veil"></div></div>
<nav class="rail" aria-label="${t.railLabel}">${rail.join('')}</nav>
<main data-count="${liveOnes.length + 3}">
${hero(t, copy, lang)}
${panels.join('\n')}
${closing(t, liveOnes.length + 1)}
${listing(t, copy)}
</main>
<footer class="foot"><p>${t.footer}</p><p>${t.licence}</p></footer>
</body>
</html>
`;
}

const gate = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>MubinFlow</title><meta name="theme-color" content="#10151c">
<style>body{margin:0;background:#10151c;color:#f4f6f8;font:16px/1.6
system-ui,sans-serif;display:grid;place-items:center;min-height:100vh}
a{color:#f7c948;margin:0 12px}</style>
<script>location.replace(/^ar/i.test(navigator.language)?'/ar/':'/en/')
</script></head><body><p><a href="/en/">English</a><a href="/ar/"
lang="ar">العربية</a></p></body></html>
`;

for (const lang of ['en', 'ar']) {
  mkdirSync(new URL(`../${lang}/`, import.meta.url), { recursive: true });
  writeFileSync(new URL(`../${lang}/index.html`, import.meta.url),
    page(lang));
}
writeFileSync(new URL('../index.html', import.meta.url), gate);
console.log('rendered en, ar and the language gate');
