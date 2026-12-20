// Planted faults, part 2 (LEDGER 4tc): structured data, bilingual,
// media, links. See seo-geo-faults.mjs.
import { A, AAR, GUIDE, HOME, SEO, clone, edit, every }
  from './seo-geo-faults.mjs';

const inMain = (f, p, html) => edit(f, p, '</main>', `${html}</main>`);
const ar = (f, from, to) => edit(f, AAR, from, to);

const flag = (f, text) => inMain(f, A, `<p>${text}</p>`);

export const FAULTS_C = {
  'snippets-open': (f) => edit(f, A, '<meta charset="utf-8">',
    '<meta charset="utf-8"><meta name="robots" content="nosnippet">'),
  'stale-stats': (f) => flag(f, 'In 2022 a survey found 40% of firms '
    + 'lost leads.'),
  'footprint': (f) => { f[HOME] = f[HOME].replace(/UAE/g, 'region'); },
  'no-claims': (f) => flag(f, 'We are ISO 27001 certified.'),
  'uae-currency': (f) => flag(f, 'Plans start at USD 500 a month.'),
  'redirects-301': (f) => { f._redirects = '/old /en/ 302\n'; },
  'pdf-summary': (f) => { f['en/brief/index.html'] = '<!doctype html>'
    + '<html lang="en"><head><title>Brief</title></head><body><main><h1>'
    + 'Brief</h1><p><a href="/files/brief.pdf">Whitepaper</a></p></main>'
    + '</body></html>'; },
  'key-takeaways': (f) => edit(f, GUIDE, '<h2>Key takeaways</h2>',
    '<h2>Background</h2>'),
};

export const FAULTS_B = {
  'jsonld-valid': (f) => edit(f, A, '{"@context"', '{"@context":,"x"'),
  'org-complete': (f) => every(f, '"foundingDate":"2020-01-01",', ''),
  'faq-schema': (f) => edit(f, SEO, '"@type":"FAQPage"', '"@type":"Thing"'),
  'offer-schema': (f) => edit(f, SEO, '"priceCurrency":"AED"',
    '"priceCurrency":""'),
  'ld-linked': (f) => edit(f, A, '"publisher":{"@id":"https://example.test'
    + '/#organization"}', '"publisher":{"@id":"https://example.test/#none"}'),
  'ld-visible': (f) => edit(f, A, /"description":"[^"]+"/,
    '"description":"Award winning guaranteed top rankings in one week."'),
  'article-type': (f) => edit(f, GUIDE, '"@type":"TechArticle"',
    '"@type":"WebPage"'),
  'person-schema': (f) => every(f,
    '"sameAs":["https://www.linkedin.com/in/sara-example"]', '"x":1'),
  'nap': (f) => edit(f, A, 'Tel +971 4 000 0000', 'Tel +971 4 111 2222'),
  'breadcrumbs': (f) => edit(f, A, '"@type":"BreadcrumbList"',
    '"@type":"ItemList"'),
  'in-language': (f) => ar(f, '"inLanguage":"ar",', ''),
  'ratings-visible': (f) => edit(f, SEO, '"offers":', '"aggregateRating":'
    + '{"@type":"AggregateRating","ratingValue":"4.9","reviewCount":'
    + '"127"},"offers":'),
  'social-tags': (f) => edit(f, A, /<meta property="og:image"[^>]*>/, ''),
  'locale-paths': (f) => {
    f['pricing/index.html'] = f[A].replaceAll('/en/about/', '/pricing/');
  },
  'hreflang-pairs': (f) => edit(f, A,
    /<link rel="alternate" hreflang="x-default"[^>]*>/, ''),
  'hreflang-targets': (f) => edit(f, A, 'hreflang="ar"\n href="https://'
    + 'example.test/ar/about/"', 'hreflang="ar"\n href="https://example.'
    + 'test/ar/about-old/"'),
  'lang-dir': (f) => ar(f, 'dir="rtl"', 'dir="ltr"'),
  'arabic-metadata': (f) => ar(f, /<title>[^<]+<\/title>/,
    '<title>About Example Studio in Dubai</title>'),
  'mixed-copy': (f) => inMain(f, AAR, '<p>خدمة جيدة تعمل بسرعة and quality '
    + 'service for every client today</p>'),
  'image-names': (f) => edit(f, A, '<img src="/img/example-studio-team-'
    + 'dubai.webp"', '<img src="/img/IMG_4829.png"'),
  'image-alt': (f) => edit(f, A, ' alt="The Example Studio team at work '
    + 'in Dubai"', ''),
  'anchors': (f) => inMain(f, A, '<a href="/en/services/">click here</a>'),
  'orphans': (f) => clone(f, 'lonely-page'),
  'unique-meta': (f) => edit(f, 'en/services/index.html',
    /<title>[^<]+<\/title>/, '<title>About Example Studio in Dubai</title>'),
  'meta-lengths': (f) => edit(f, A, /name="description" content="[^"]+"/,
    `name="description" content="${'long description '.repeat(12)}"`),
  'broken-links': (f) => inMain(f, A, '<a href="/en/gone/">Gone page</a>'),
  'public-content': (f) => {
    for (const k of ['ar/about/', 'ar/services/', 'ar/guides/uae-seo-guide/']) {
      delete f[`${k}index.html`];
    }
  },
};

