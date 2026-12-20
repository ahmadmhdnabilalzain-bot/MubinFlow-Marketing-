// A small, correct, bilingual site for the SEO and GEO gate tests
// (LEDGER 4tc): a made-up studio, five pages in /en/ and /ar/. The
// good site passes every gate; each planted fault breaks one.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { AR_BLUF, EN_BLUF, FAQ, PAGES } from './seo-geo-fixture-text.mjs';

export const ORIGIN = 'https://example.test';
export const NOW = Date.parse('2026-12-20');
export const today = () => new Date().toISOString().slice(0, 10);
const IMG = '/img/example-studio-team-dubai.webp';
const SAME = ['https://www.linkedin.com/company/example-studio',
  'https://www.instagram.com/examplestudio'];
const PERSON = ['https://www.linkedin.com/in/sara-example'];
const L = { en: 0, ar: 1 };
const url = (loc, slug) => `${ORIGIN}/${loc}/${slug}`;
const j = (o) => `<script type="application/ld+json">${
  JSON.stringify(o)}</script>`;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

function graph(pg, loc, bluf, faq) {
  const u = url(loc, pg.slug);
  const [title, h1] = pg[loc];
  const nodes = [
    { '@type': 'Organization', '@id': `${ORIGIN}/#organization`,
      name: 'Example Studio', url: ORIGIN, logo: `${ORIGIN}/img/logo.svg`,
      foundingDate: '2020-01-01', founder: { '@id': `${ORIGIN}/#founder` },
      areaServed: 'AE', sameAs: SAME,
      contactPoint: { '@type': 'ContactPoint', contactType: 'sales',
        telephone: '+971 4 000 0000' } },
    { '@type': 'Person', '@id': `${ORIGIN}/#founder`, name: 'Sara Example',
      sameAs: PERSON },
    { '@type': 'WebSite', '@id': `${ORIGIN}/#website`,
      name: 'Example Studio', url: ORIGIN },
    { '@type': pg.article ? 'TechArticle' : 'WebPage', '@id': `${u}#page`,
      name: title, headline: h1, description: bluf, inLanguage: loc,
      isPartOf: { '@id': `${ORIGIN}/#website` },
      publisher: { '@id': `${ORIGIN}/#organization` },
      ...(pg.article ? { author: { '@id': `${ORIGIN}/#founder` },
        datePublished: '2026-11-01', dateModified: '2026-12-01' } : {}) }];
  if (pg.slug) nodes.push(crumbs(pg, loc, u, h1));
  if (pg.key === 'seo') nodes.push({ '@type': 'Service',
    '@id': `${u}#service`, name: h1, description: bluf, inLanguage: loc,
    provider: { '@id': `${ORIGIN}/#organization` },
    offers: { '@type': 'Offer', priceCurrency: 'AED',
      description: 'Monthly retainer, quoted after the scope is agreed.' } });
  if (faq) nodes.push({ '@type': 'FAQPage', '@id': `${u}#faq`,
    inLanguage: loc, mainEntity: FAQ[loc].map(([q, a]) => ({
      '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer',
        text: a } })) });
  return j({ '@context': 'https://schema.org', '@graph': nodes });
}

function crumbs(pg, loc, u, h1) {
  const home = { '@type': 'ListItem', position: 1,
    name: loc === 'en' ? 'Home' : 'الرئيسية', item: url(loc, '') };
  const parts = pg.slug.split('/').filter(Boolean);
  const mid = parts.slice(0, -1).map((p, i) => {
    const hit = PAGES.find((x) => x.slug === `${parts.slice(0, i + 1)
      .join('/')}/`);
    return { '@type': 'ListItem', position: i + 2,
      name: hit ? hit[loc][1] : p, item: url(loc, `${parts.slice(0, i + 1)
        .join('/')}/`) };
  });
  return { '@type': 'BreadcrumbList', itemListElement: [home, ...mid,
    { '@type': 'ListItem', position: mid.length + 2, name: h1, item: u }] };
}

const NAV = [['', 'Home', 'الرئيسية'], ['about/', 'About Example Studio',
  'عن استوديو المثال'], ['services/', 'Marketing services',
  'خدمات التسويق'], ['guides/uae-seo-guide/', 'SEO guide for the UAE',
  'دليل تحسين البحث']];

function body(pg, loc, bluf) {
  const i = L[loc];
  const [, h1] = pg[loc];
  const extra = pg.h2.map((h, n) => {
    const faq = pg.key === 'seo' && n === 1;
    const t = loc === 'en' ? EN_BLUF(h[2]) : AR_BLUF(h[3]);
    const take = pg.article && n === 0 ? `<ul><li>${loc === 'en'
      ? 'Serve real HTML' : 'قدّم صفحات كاملة'}</li><li>${loc === 'en'
      ? 'Answer first' : 'ابدأ بالإجابة'}</li></ul>` : '';
    return `<section><h2>${h[i]}</h2><p>${t}</p>${take}${faq ? faqHtml(loc)
      : ''}`
      + `${pg.key === 'seo' && n === 0 ? tableHtml(loc) : ''}</section>`;
  }).join('\n');
  const pre = pg.article ? `<p><span>${loc === 'en' ? 'By' : 'بقلم'} `
    + `Sara Example</span> <time datetime="2026-11-01">${loc === 'en'
      ? '1 Nov 2026' : '1 نوفمبر 2026'}</time> <time datetime="2026-12-01">${
      loc === 'en' ? '1 Dec 2026' : '1 ديسمبر 2026'}</time></p>` : '';
  const alt = loc === 'en' ? 'The Example Studio team at work in Dubai'
    : 'فريق استوديو المثال أثناء العمل في دبي';
  const home = pg.key === 'home' ? `<p><a href="/${loc}/services/seo-geo/">${
    loc === 'en' ? 'SEO and GEO service' : 'خدمة تحسين البحث'}</a></p>` : '';
  const pad = pg.key === 'home' ? '' : fill(loc, pg.slug.length);
  return `<h1>${h1}</h1><p>${bluf}</p>${pre}${home}${pad}
<img src="${IMG}" alt="${alt}" width="800" height="400">
${extra}`;
}

// Filler of distinct words so a page is not a thin stub (4tc 30) and no
// phrase repeats (4tc 29): five short paragraphs, in the page's script.
const AL = 'abcdefghijklmnopqrstuvwxyz';
const AA = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي';
const fill = (loc, k) => Array.from({ length: 5 }, (_, p) => `<p>${
  Array.from({ length: 45 }, (_, i) => {
    const n = (p * 45 + i) * 7 + k;
    const s = loc === 'en' ? AL : AA;
    return s[n % s.length] + s[(n >> 3) % s.length] + s[(n >> 5) % s.length]
      + s[(n >> 7) % s.length] + (loc === 'en' ? 'ing' : 'ون');
  }).join(' ')}.</p>`).join('');

const faqHtml = (loc) => FAQ[loc].map(([q, a]) => `<details><summary>${q}`
  + `</summary><p>${a}</p></details>`).join('');
const tableHtml = (loc) => `<table><tr><th>${loc === 'en' ? 'Plan'
  : 'الخطة'}</th><th>${loc === 'en' ? 'Pricing model' : 'نموذج التسعير'}`
  + `</th></tr><tr><td>${loc === 'en' ? 'Retainer' : 'اشتراك'}</td><td>${
    loc === 'en' ? 'Monthly' : 'شهري'}</td></tr></table>`;

export function pageHtml(pg, loc) {
  const i = L[loc];
  const [title, h1] = pg[loc];
  const bluf = loc === 'en' ? EN_BLUF(h1) : AR_BLUF(h1);
  const u = url(loc, pg.slug);
  const faq = pg.key === 'seo';
  const alts = ['en', 'ar'].map((l) => `<link rel="alternate" hreflang="${l}"
 href="${url(l, pg.slug)}">`).join('')
    + `<link rel="alternate" hreflang="x-default" href="${url('en',
      pg.slug)}">`;
  const desc = loc === 'en' ? `${h1}: plain scope, approved work and a `
    + 'weekly report for UAE businesses.' : `${h1}: نطاق واضح وعمل معتمد `
    + 'وتقرير أسبوعي للشركات في الإمارات.';
  return `<!doctype html>
<html lang="${loc}" dir="${loc === 'ar' ? 'rtl' : 'ltr'}"><head>
<meta charset="utf-8"><title>${esc(title)}</title>
<meta name="msvalidate.01" content="0000000000">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${u}">${alts}
<link rel="stylesheet" href="/css/site.css"><script src="/js/site.js"
 defer></script>
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${ORIGIN}${IMG}">
<meta property="og:url" content="${u}">
<meta name="twitter:card" content="summary_large_image">
${graph(pg, loc, bluf, faq)}
</head><body>
<header><nav>${NAV.map(([s, en, ar]) => `<a href="/${loc}/${s}">${
  loc === 'en' ? en : ar}</a>`).join(' ')}
<a href="/${loc === 'en' ? 'ar' : 'en'}/${pg.slug}" hreflang="${
  loc === 'en' ? 'ar' : 'en'}">${loc === 'en' ? 'العربية' : 'English'}</a>
</nav></header>
<main>${pg.article ? '<article>' : ''}${body(pg, loc, bluf)}${
  pg.article ? '</article>' : ''}</main>
<footer><p>Example Studio L.L.C., Dubai, UAE. Tel +971 4 000 0000.
Founder: Sara Example.</p>
<dl><dt>GEO</dt><dd>${loc === 'en' ? 'Being the source an AI answer cites.'
  : 'أن تكون المصدر الذي تذكره إجابة الذكاء.'}</dd></dl></footer>
</body></html>`;
}

/** The good site as { path: text }. */
export function goodFiles(now = '2026-12-01') {
  const f = {};
  const locs = [];
  for (const loc of ['en', 'ar']) {
    for (const pg of PAGES) {
      f[`${loc}/${pg.slug}index.html`] = pageHtml(pg, loc);
      locs.push(url(loc, pg.slug));
    }
  }
  f['index.html'] = `<!doctype html><meta http-equiv="refresh" `
    + `content="0; url=/en/"><link rel="canonical" href="${ORIGIN}/en/">`;
  f['robots.txt'] = `User-agent: *\nAllow: /\nSitemap: ${ORIGIN}/sitemap.xml\n`;
  f['sitemap.xml'] = `<urlset>${locs.map((l) => `<url><loc>${l}</loc></url>`)
    .join('')}</urlset>`;
  const core = locs.filter((l) => /\/en\//.test(l));
  f['llms.txt'] = `# Example Studio\n\nLast updated: ${now}\n\n`
    + core.map((l) => `- [Page](${l})`).join('\n') + '\n';
  f['llms-full.txt'] = `# Example Studio\n\nLast updated: ${now}\n\n`
    + 'Example Studio is a marketing company in Dubai.\n\n'
    + core.map((l) => `- [Page](${l})`).join('\n') + '\n';
  f['404.html'] = '<!doctype html><html lang="en"><head><meta name="robots" '
    + 'content="noindex"><title>Missing</title></head><body><p>Missing.</p>'
    + '</body></html>';
  const assets = ['css/site.css', 'js/site.js', 'img/logo.svg',
    IMG.slice(1)];
  for (const k of assets) {
    f[k] = '/* asset */';
  }
  return f;
}

/** Writes files to a new temp folder; returns the folder. */
export function writeSite(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'seo-geo-'));
  for (const [rel, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    fs.writeFileSync(path.join(root, rel), text);
  }
  return root;
}

/** A stand-in for fetch over the files, as the live site would answer:
 * `over` maps an address to { status, headers, body } to change one. */
export function makeFetch(files, over = {}) {
  const type = (p) => (/\.html?$|\/$/.test(p) ? 'text/html' : 'text/plain');
  return async (u) => {
    const a = new URL(u);
    const key = a.href;
    const hit = over[key];
    const path = a.pathname;
    let r = hit ?? { status: 404, headers: {}, body: 'missing' };
    if (!hit && key === `http://${a.host}/`) r = { status: 301,
      headers: { location: `https://${a.host}/` }, body: '' };
    else if (!hit && a.host.startsWith('www.')) r = { status: 301,
      headers: { location: `${ORIGIN}${path}` }, body: '' };
    else if (!hit && a.protocol === 'https:' && a.host === 'example.test') {
      const rel = path.slice(1);
      const f = files[rel] ?? files[`${rel}index.html`];
      if (f !== undefined && rel !== '') r = { status: 200,
        headers: { 'content-type': type(path) }, body: f };
      else if (path === '/') r = { status: 200, headers: {
        'content-type': 'text/html' }, body: files['index.html'] };
    }
    return { status: r.status, headers: new Headers(r.headers),
      text: async () => r.body };
  };
}
