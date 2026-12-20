// A small, correct built bilingual site for the search-basics tests.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const ORIGIN = 'https://example.test';
const PAGES = [['en', '', 'Example Studio: search-ready marketing for UAE'],
  ['ar', 'ar/', 'استوديو المثال: تسويق جاهز للبحث للإمارات']];

const ld = (o) => `<script type="application/ld+json">${
  JSON.stringify(o)}</script>`;

export function pageHtml(lang, slug, title) {
  const alt = (l, s) => `<link rel="alternate" hreflang="${l}" `
    + `href="${ORIGIN}/${s}">`;
  return `<!doctype html><html lang="${lang}" dir="${
    lang === 'ar' ? 'rtl' : 'ltr'}"><head><meta charset="utf-8">
<title>${title}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${lang === 'ar'
    ? 'وصف الصفحة العربية بطول مناسب لمحركات البحث وللقارئ في الإمارات.'
    : 'A plain description of the English page, long enough to read well.'
}">
<link rel="canonical" href="${ORIGIN}/${slug}">
${alt('en', '')}${alt('ar', 'ar/')}${alt('x-default', '')}
${ld({ '@context': 'https://schema.org', '@graph': [
    { '@type': 'Organization', name: 'Example Studio', url: ORIGIN },
    { '@type': 'WebSite', name: 'Example Studio', url: ORIGIN }] })}
</head><body><main><h1>${title}</h1><p>Words.</p>
<img src="a.svg" alt="a"></main></body></html>`;
}

/** Writes the good site to a new temp folder and returns its path. */
export function makeSite() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'site-basics-'));
  for (const [lang, slug, title] of PAGES) {
    fs.mkdirSync(path.join(root, slug), { recursive: true });
    fs.writeFileSync(path.join(root, slug, 'index.html'),
      pageHtml(lang, slug, title));
  }
  fs.writeFileSync(path.join(root, 'robots.txt'),
    `User-agent: *\nAllow: /\nSitemap: ${ORIGIN}/sitemap.xml\n`);
  fs.writeFileSync(path.join(root, 'sitemap.xml'), '<urlset>'
    + PAGES.map((p) => `<url><loc>${ORIGIN}/${p[1]}</loc></url>`).join('')
    + '</urlset>');
  fs.writeFileSync(path.join(root, 'llms.txt'), '# Example Studio\n');
  return root;
}
