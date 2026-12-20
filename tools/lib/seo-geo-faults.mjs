// One planted fault per gate (LEDGER 4tc): each function breaks the
// good fixture site in the one way its gate must catch. `f` is the
// { path: text } of the site; `x` carries config and the lab run.
export const A = 'en/about/index.html';
export const AAR = 'ar/about/index.html';
export const SEO = 'en/services/seo-geo/index.html';
export const HOME = 'en/index.html';
export const GUIDE = 'en/guides/uae-seo-guide/index.html';

export function edit(f, p, from, to) {
  const s = f[p];
  if (s === undefined) throw new Error(`no file ${p}`);
  const n = s.replace(from, to);
  if (n === s) throw new Error(`the fault did not apply to ${p}`);
  f[p] = n;
}
export function every(f, from, to) {
  let hit = 0;
  for (const p of Object.keys(f)) {
    if (!/\.html$/.test(p)) continue;
    const n = f[p].replaceAll(from, to);
    if (n !== f[p]) { f[p] = n; hit += 1; }
  }
  if (!hit) throw new Error(`the fault did not apply anywhere: ${from}`);
}
/** A copy of the About page at a new address (a new page of the site). */
export function clone(f, slug, tweak = (s) => s) {
  const html = f[A].replaceAll('/en/about/', `/en/${slug}/`);
  f[`en/${slug}/index.html`] = tweak(html);
  f['sitemap.xml'] = f['sitemap.xml'].replace('</urlset>',
    `<url><loc>https://example.test/en/${slug}/</loc></url></urlset>`);
}
const inMain = (f, p, html) => edit(f, p, '</main>', `${html}</main>`);

export const FAULTS_A = {
  'robots-bots': (f) => { f['robots.txt'] = 'User-agent: OAI-SearchBot\n'
    + `Disallow: /\n\n${f['robots.txt']}`; },
  'robots-assets': (f) => { f['robots.txt'] = f['robots.txt']
    .replace('Allow: /', 'Disallow: /css/'); },
  'served-html': (f) => edit(f, HOME, /<main>[\s\S]*<\/main>/,
    '<main><div id="root"></div></main>'),
  'core-in-dom': (f) => inMain(f, A, '<div role="tabpanel"></div>'),
  'top-of-dom': (f) => edit(f, HOME, '<body>',
    '<body><div class="intercom-lightweight-app">Chat now</div>'),
  'llms-present': (f) => { delete f['llms-full.txt']; },
  'llms-curated': (f) => { f['llms.txt'] += '- [Privacy]'
    + '(https://example.test/en/privacy/)\n'; },
  'llms-dated': (f) => { f['llms.txt'] = f['llms.txt']
    .replace(/Last updated:.*\n/, ''); },
  'canonical-self': (f) => edit(f, A, 'rel="canonical" href="https://example',
    'rel="canonical" href="https://www.example'),
  'canonical-lang': (f) => edit(f, AAR, /rel="canonical" href="[^"]+"/,
    'rel="canonical" href="https://example.test/en/about/"'),
  'preview-noindex': (f, x) => { x.config.preview = true; },
  'hash-routes': (f) => inMain(f, HOME, '<a href="/#services">Services</a>'),
  'click-depth': (f) => {
    clone(f, 'services/seo-geo/deep-checklist');
    clone(f, 'services/seo-geo/deep-checklist/more-steps');
    inMain(f, SEO, '<a href="/en/services/seo-geo/deep-checklist/">'
      + 'Deep checklist for SEO</a>');
    inMain(f, 'en/services/seo-geo/deep-checklist/index.html',
      '<a href="/en/services/seo-geo/deep-checklist/more-steps/">'
      + 'More steps in the checklist</a>');
  },
  'sitemap-clean': (f) => { f['sitemap.xml'] = f['sitemap.xml'].replace(
    '</urlset>', '<url><loc>https://example.test/en/gone/</loc></url>'
    + '</urlset>'); },
  'no-login-wall': (f) => inMain(f, A, '<input type="password">'),
  'slugs': (f) => clone(f, 'blog/post-1'),
  'crawl-traps': (f) => inMain(f, A, '<a href="/en/services/?sort=asc'
    + '&filter=x&page=99">Services sorted</a>'),
  'real-404': (f) => { delete f['404.html']; },
  'bluf': (f) => edit(f, A, /<h1>About Example Studio<\/h1><p>[^<]+<\/p>/,
    '<h1>About Example Studio</h1><p>Short answer.</p>'),
  'chunking': (f) => inMain(f, A, `<p>${'long words here '.repeat(70)}</p>`),
  'html-tables': (f) => inMain(f, A, '<img src="/img/example-studio-'
    + 'pricing-table.webp" alt="Pricing table of the plans">'),
  'faq-short': (f) => edit(f, SEO, '<p>The client approves every piece '
    + 'in the app before it is used.</p>',
    `<p>${'More words. '.repeat(50)}</p>`),
  'article-dates': (f) => edit(f, GUIDE, /<time[^>]*>[^<]*<\/time>/g, ''),
  'duplicate-copy': (f) => {
    const para = /<h2>[^<]+<\/h2><p>([^<]+)<\/p>/.exec(f[A])[1];
    inMain(f, 'en/services/index.html', `<p>${para}</p>`);
  },
  'pagination': (f) => inMain(f, HOME, '<a href="/en/guides/?page=2">'
    + 'Guides, page two</a>'),
};
