// The page markup. One template, two languages.
const MODE = `(function(d){var r=matchMedia(
'(prefers-reduced-motion: reduce)').matches,m='live';try{
var c=document.createElement('canvas'),g=c.getContext('webgl2')||
c.getContext('webgl');if(!g)m='static';var e=g&&g.getExtension(
'WEBGL_debug_renderer_info');if(e&&/swiftshader|llvmpipe|software/i
.test(g.getParameter(e.UNMASKED_RENDERER_WEBGL)))m='lite'}catch(x){
m='static'}if(r||(navigator.deviceMemory&&navigator.deviceMemory<2)||
(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<3))
m='static';if(/[?&]mode=(live|lite|static)/.test(location.search))
m=RegExp.$1;d.documentElement.dataset.mode=m})(document)`;

const FONTS = ['plex-latin-400', 'plex-latin-600', 'plexar-arabic-400',
  'plexar-arabic-600'];

export function page(c, poster) {
  const pre = FONTS.filter((f) => c.lang === 'ar'
    ? f.startsWith('plexar') : f.startsWith('plex-'))
    .map((f) => `<link rel="preload" as="font" type="font/woff2" ` +
      `href="/fonts/${f}.woff2" crossorigin>`).join('\n');
  const chapters = c.chapters.map(([k, t, p], i) => `
<article class="panel chap" data-i="${i}">
<p class="kick">${k}</p><h2>${t}</h2><p>${p}</p></article>`).join('');
  const steps = c.steps.map(([t, p], i) => `
<li><span class="num">0${i + 1}</span><h3>${t}</h3><p>${p}</p></li>`)
    .join('');
  const groups = c.groups.map(([t, n, p], i) => `
<li><svg class="gl-ico" viewBox="-1 -1 2 2" aria-hidden="true">
${['<path d="M0-.8L.6 0 0 .8-.6 0Z"/>', '<rect x="-.55" y="-.55" ' +
  'width="1.1" height="1.1"/>', '<circle r=".55" class="ring"/>',
  '<path d="M0-.7L.7.6-.7.6Z"/>'][i]}</svg>
<b class="count">${n}</b><h3>${t}</h3><p>${p}</p></li>`).join('');
  const a = c.approve;
  return `<!doctype html>
<html lang="${c.lang}" dir="${c.dir}" data-mode="static">
<head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${c.title}</title>
<meta name="description" content="${c.desc}">
<meta name="theme-color" content="#10151c">
<link rel="icon" href="/brand/favicon.svg" type="image/svg+xml">
${pre}
<script>${MODE}</script>
<script type="module" src="/src/main.js"></script>
<link rel="stylesheet" href="/src/styles/main.css">
</head>
<body>
<a class="skip" href="#main">${c.skip}</a>
<header class="bar" data-theme="dark">
<a class="brand" href="/${c.lang}/" aria-label="MubinFlow">
<img class="logo-paper" src="/brand/mubinflow-wordmark-paper.svg"
 width="143" height="20" alt="MubinFlow">
<img class="logo-ink" src="/brand/mubinflow-wordmark-ink.svg"
 width="143" height="20" alt="" aria-hidden="true"></a>
<nav aria-label="${c.nav}">
<a class="lang" href="/${c.other}/" hreflang="${c.other}"
 lang="${c.other}">${c.otherLabel}</a>
<a class="btn btn-sm" href="%VITE_START_URL%" data-start>${c.start}</a>
</nav></header>
<main id="main">
<section class="story" id="story">
<div class="pin">
<div class="poster">${poster}</div>
<canvas class="gl" aria-hidden="true"></canvas>
<div class="veil"></div>
<div class="panel hero">
<p class="eyebrow">${c.eyebrow}</p>
<h1>${c.h1}</h1>
<p class="tagline">${c.tagline}</p>
<p class="sub">${c.sub}</p>
<div class="actions">
<a class="btn" href="%VITE_START_URL%" data-start>${c.start}</a>
<a class="btn btn-ghost" href="#prices">${c.prices}</a></div>
<p class="note">${c.priceNote}</p></div>
<div class="chaps">${chapters}</div>
<div class="panel approve" role="group" aria-label="${a.ready}">
<div><p class="kick">${a.ready}</p><p class="items">${a.items}</p></div>
<button class="btn" type="button" data-approve
 data-done="${a.done}">${a.btn}</button>
<p class="demo">${a.note}</p></div>
<div class="panel end"><h2>${c.endTitle}</h2>
<a class="btn" href="%VITE_START_URL%" data-start>${c.start}</a></div>
<div class="cue" aria-hidden="true"><i></i>${c.scroll}</div>
<div class="meter" aria-hidden="true"><i></i></div>
</div></section>
<section class="band paper" id="how"><div class="wrap">
<h2>${c.howTitle}</h2><ol class="steps">${steps}</ol></div></section>
<section class="band ink" id="roster"><div class="wrap">
<h2>${c.rosterTitle}</h2><ul class="groups">${groups}</ul></div>
</section>
<section class="band paper" id="prices"><div class="wrap">
<h2>${c.priceTitle}</h2><p class="big">${c.priceBig}</p>
<p>${c.priceText}</p>
<a class="btn" href="%VITE_START_URL%" data-start>${c.start}</a>
</div></section></main>
<footer class="foot"><div class="wrap"><p>${c.foot}</p></div></footer>
</body></html>
`;
}
