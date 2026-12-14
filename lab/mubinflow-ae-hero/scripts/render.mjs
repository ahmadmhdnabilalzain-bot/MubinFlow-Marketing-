// Builds the static HTML for /en/ and /ar/ from the data files, so the
// words are in the first response (the text is the LCP) and a new sector
// needs only a new entry in src/data/sectors.js.
import { mkdirSync, writeFileSync } from 'node:fs';
import { SECTORS } from '../src/data/sectors.js';
import { SECTOR_COPY, UI } from '../src/data/copy.js';
import { ordered } from '../src/layout.js';
import { posterMarkup, glyphIcon } from '../src/poster.js';

const MARKETING_START_URL = process.env.MARKETING_START_URL
  || 'https://marketing.mubinflow.ae/';
const URLS = { MARKETING_START_URL };
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const sectors = ordered(SECTORS);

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

function hero(t, copy, rtl) {
  const names = Object.fromEntries(sectors.map((s) => [s.id,
    esc(copy[s.id].name)]));
  const pills = sectors.filter((s) => s.status === 'live').map((s) => {
    return `<li><a class="pill" href="${hrefOf(s)}"`
      + `${s.url ? ' rel="noopener"' : ` data-product="${s.id}"`}>`
      + `<span class="pill-name">${fullName(t, copy[s.id])}</span>`
      + `<span class="pill-act">${t.actions[s.action]}`
      + `<i aria-hidden="true"></i></span></a></li>`;
  });
  return `<section class="hero" id="top" data-chapter="0">`
    + `<div class="poster" role="img" aria-label="${t.posterLabel}">`
    + `${posterMarkup(sectors, names, rtl)}</div>`
    + `<div class="hero-copy"><p class="eyebrow">${t.eyebrow}</p>`
    + `<h1>${t.h1}</h1><p class="lead">${t.lead}</p>`
    + `<ul class="pills">${pills.join('')}</ul></div>`
    + `<p class="cue"><span>${t.cue}</span><i aria-hidden="true"></i></p>`
    + `</section>`;
}

function panel(t, copy, s, i) {
  const c = copy[s.id];
  const num = String(i + 1).padStart(2, '0');
  const status = s.status === 'live' ? t.live : t.soon;
  return `<section class="panel ${s.status}" id="s-${s.id}" `
    + `data-chapter="${i + 1}" data-sector="${s.id}">`
    + `<div class="card"><p class="kicker"><span class="num">${num}</span>`
    + `<span class="status ${s.status}">${status}</span></p>`
    + `${glyphIcon(s.form, s.status)}`
    + `<h2>${fullName(t, c)}</h2><p class="line">${esc(c.line)}</p>`
    + `${action(t, s)}</div></section>`;
}

function closing(t, n) {
  return `<section class="panel close" data-chapter="${n + 1}">`
    + `<div class="card wide"><h2>${t.closeTitle}</h2>`
    + `<p class="line">${t.closeLine}</p>`
    + `<a class="btn soon" href="#access"><span>${t.closeAction}</span>`
    + `<i aria-hidden="true"></i></a></div></section>`;
}

function listing(t, copy) {
  const rows = sectors.map((s) => {
    const c = copy[s.id];
    const st = s.status === 'live' ? t.live : t.soon;
    return `<li class="row ${s.status}">${glyphIcon(s.form, s.status)}`
      + `<div><h3>${fullName(t, c)}</h3><p>${esc(c.line)}</p></div>`
      + `<span class="status ${s.status}">${st}</span>`
      + `${action(t, s)}</li>`;
  });
  const opts = sectors.map((s) => `<option value="${s.id}">${t.brand} - `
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
  const rtl = t.dir === 'rtl';
  const rail = ['top', ...sectors.map((s) => `s-${s.id}`)].map((id, i) => {
    const nm = i === 0 ? t.brand : esc(copy[id.slice(2)].name);
    return `<a href="#${id}" data-dot="${i}"><span>${nm}</span></a>`;
  });
  const panels = sectors.map((s, i) => panel(t, copy, s, i));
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
<div class="stage" aria-hidden="true"><canvas id="world"></canvas>
<div class="tags" id="tags"></div><div class="veil"></div></div>
<nav class="rail" aria-label="${t.railLabel}">${rail.join('')}</nav>
<main data-count="${sectors.length + 2}">
${hero(t, copy, rtl)}
${panels.join('\n')}
${closing(t, sectors.length)}
${listing(t, copy)}
</main>
<footer class="foot"><p>${t.footer}</p></footer>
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
