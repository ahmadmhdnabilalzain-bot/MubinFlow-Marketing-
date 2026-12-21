// The technical layer of every built site (LEDGER 4tc): what the SEO
// and GEO gates need that is not the page's design or copy. The website
// build maker applies it to every build (site-layer-apply.mjs), so no
// site is made without it. From one spec it writes robots.txt,
// sitemap.xml, llms.txt, llms-full.txt, 404.html, and per page the
// OpenGraph, Twitter and JSON-LD tags. Only facts in the spec appear:
// nothing is invented (a missing founder or price stays missing).
//   spec = { origin, now: 'YYYY-MM-DD', name, summary, facts: [line],
//     org: { name, url, logo, areaServed, address, sameAs, foundingDate,
//       founder, contactPoint }, brand, social image, pages: [{ path,
//       lang, title, description, image, imageAlt, icon, core, faq, crumbs,
//       service }] }
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
  .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const abs = (spec, p) => (/^https?:/.test(p) ? p : `${spec.origin}${p}`);

/** Breaks long lines at spaces (the repo's 80-column rule for built
 * files). A JSON-LD block is never cut: see ldScript. */
export function wrapLines(html, max = 80) {
  return html.split('\n').map((line) => {
    const out = [];
    let rest = line;
    while (rest.length > max) {
      let at = rest.lastIndexOf(' ', max);
      if (at < 1) at = rest.indexOf(' ', max);
      if (at < 1) break;
      out.push(rest.slice(0, at));
      rest = rest.slice(at + 1);
    }
    out.push(rest);
    return out.join('\n');
  }).join('\n');
}

/** A JSON-LD script whose spaces are written \u0020, so wrapLines can
 * never cut a string in the middle. */
export const ldScript = (graph) => '<script type="application/ld+json">'
  + JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })
    .replace(/</g, '\\u003c').replace(/ /g, '\\u0020') + '</script>';

const ids = (spec) => ({ org: `${spec.origin}/#organization`,
  site: `${spec.origin}/#website`, brand: `${spec.origin}/#brand` });

function orgNodes(spec) {
  const id = ids(spec);
  const o = spec.org;
  const node = { '@type': 'Organization', '@id': id.org, name: o.name,
    url: o.url ?? spec.origin, ...(o.logo && { logo: abs(spec, o.logo) }) };
  for (const k of ['areaServed', 'address', 'sameAs', 'foundingDate',
    'founder', 'contactPoint']) if (o[k]) node[k] = o[k];
  if (spec.brand) node.brand = { '@id': id.brand };
  const out = [node];
  if (spec.brand) out.push({ '@type': 'Brand', '@id': id.brand,
    name: spec.brand, ...(o.logo && { logo: abs(spec, o.logo) }) });
  out.push({ '@type': 'WebSite', '@id': id.site,
    name: spec.brand ?? o.name, url: `${spec.origin}/`,
    inLanguage: [...new Set(spec.pages.map((p) => p.lang))],
    publisher: { '@id': id.org } });
  return out;
}

function pageNodes(spec, pg) {
  const id = ids(spec);
  const url = abs(spec, pg.path);
  const out = [{ '@type': 'WebPage', '@id': `${url}#webpage`, url,
    name: pg.title, description: pg.description, inLanguage: pg.lang,
    isPartOf: { '@id': id.site }, publisher: { '@id': id.org } }];
  if (pg.faq?.length) out.push({ '@type': 'FAQPage', '@id': `${url}#faq`,
    inLanguage: pg.lang, isPartOf: { '@id': id.site },
    mainEntity: pg.faq.map(([q, a]) => ({ '@type': 'Question', name: q,
      acceptedAnswer: { '@type': 'Answer', text: a } })) });
  if (pg.crumbs?.length) out.push({ '@type': 'BreadcrumbList',
    itemListElement: pg.crumbs.map(([name, item], i) => ({
      '@type': 'ListItem', position: i + 1, name, item: abs(spec, item) })) });
  if (pg.service) out.push({ '@type': 'Service', '@id': `${url}#service`,
    inLanguage: pg.lang, provider: { '@id': id.org }, ...pg.service });
  return out;
}

/** The head tags of one page: OpenGraph, Twitter and JSON-LD. */
export function headTags(spec, pg) {
  const img = pg.image ? abs(spec, pg.image) : null;
  const icon = pg.icon
    ? `<link rel="apple-touch-icon" href="${esc(abs(spec, pg.icon))}">`
    : null;
  const loc = pg.lang === 'ar' ? 'ar_AE' : 'en_AE';
  const og = [['og:type', 'website'], ['og:site_name',
    spec.brand ?? spec.org.name], ['og:locale', loc],
  ['og:url', abs(spec, pg.path)], ['og:title', pg.title],
  ['og:description', pg.description], ...(img ? [['og:image', img]] : []),
  ...(img && pg.imageAlt ? [['og:image:alt', pg.imageAlt]] : [])]
    .map(([k, v]) => `<meta property="${k}" content="${esc(v)}">`);
  const tw = [['twitter:card', 'summary_large_image'],
    ['twitter:title', pg.title], ['twitter:description', pg.description],
    ...(img ? [['twitter:image', img]] : [])]
    .map(([k, v]) => `<meta name="${k}" content="${esc(v)}">`);
  return [...(icon ? [icon] : []), ...og, ...tw, ldScript([...orgNodes(spec),
    ...pageNodes(spec, pg)])].join('\n');
}
