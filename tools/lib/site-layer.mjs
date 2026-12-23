// The technical layer of every built site (LEDGER 4tc): what the SEO
// and GEO gates need that is not the page's design or copy. The website
// build maker applies it to every build (site-layer-apply.mjs), so no
// site is made without it. From one spec it writes robots.txt,
// sitemap.xml, llms.txt, llms-full.txt, 404.html, and per page the
// OpenGraph, Twitter and JSON-LD tags. Only facts in the spec appear:
// nothing is invented (a missing founder or price stays missing).
//   spec = { origin, now: 'YYYY-MM-DD', name, summary, facts: [line],
//     org: { '@id', name, url, logo, brandLogo, areaServed, address,
//       sameAs, foundingDate, founder, contactPoint }, brand, social image,
//     pages: [{ path,
//       lang, title, description, image, imageAlt, icon, core, faq, crumbs,
//       service }] }
import {
  breadcrumbs, faqPage,
} from '../../packages/schema-ld/src/index.ts';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
  .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const abs = (spec, p) => (/^https?:/.test(p) ? p : `${spec.origin}${p}`);

/** The spaces of a line where it may be broken. Inside a <style> a
 * space in a quoted string or in url(...) is never one (a newline there
 * ends the string and drops the rule); `css` says whether the line
 * begins inside a style. Returns { ok: Set of indexes, css }. */
function breaks(line, css) {
  const ok = new Set();
  let quote = '', paren = 0, inCss = css;
  for (let i = 0; i < line.length; i += 1) {
    const c = line[i];
    if (!inCss && /^<style\b/i.test(line.slice(i, i + 7))) inCss = true;
    if (inCss && /^<\/style/i.test(line.slice(i, i + 8))) {
      inCss = false; quote = ''; paren = 0;
    }
    if (inCss) {
      if (quote) { if (c === quote) quote = ''; }
      else if (c === '"' || c === '\'') quote = c;
      else if (c === '(' && /url$/i.test(line.slice(0, i))) paren = 1;
      else if (c === ')') paren = 0;
    } else if (c === '(' && /url$/i.test(line.slice(0, i))) paren = 1;
    else if (c === ')') paren = 0;
    if (c === ' ' && !quote && !paren) ok.add(i);
  }
  return { ok, css: inCss };
}

/** Breaks long lines at spaces (the repo's 80-column rule for built
 * files). A JSON-LD block is never cut: see ldScript. A space inside a
 * quoted CSS string or a url() is never a break. */
export function wrapLines(html, max = 80) {
  let css = false;
  return html.split('\n').map((line) => {
    const { ok, css: after } = breaks(line, css);
    const cuts = [...ok].sort((x, y) => x - y);
    const out = [];
    let from = 0;
    while (line.length - from > max) {
      // the last space within the width, else the first one past it
      const fit = cuts.filter((i) => i > from && i <= from + max);
      const at = fit.length ? fit[fit.length - 1]
        : cuts.find((i) => i > from + max);
      if (at === undefined) break;
      out.push(line.slice(from, at));
      from = at + 1;
    }
    out.push(line.slice(from));
    css = after;
    return out.join('\n');
  }).join('\n');
}

/** A JSON-LD script whose spaces are written \u0020, so wrapLines can
 * never cut a string in the middle. */
export const ldScript = (graph) => '<script type="application/ld+json">'
  + JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })
    .replace(/</g, '\\u003c').replace(/ /g, '\\u0020') + '</script>';

// the owner company keeps its own id on every site of its brands
const ids = (spec) => ({ org: spec.org['@id']
  ?? `${spec.origin}/#organization`,
  site: `${spec.origin}/#website`, brand: `${spec.origin}/#brand` });

function orgNodes(spec) {
  const id = ids(spec);
  const o = spec.org;
  const node = { '@type': 'Organization', '@id': id.org, name: o.name,
    url: o.url ?? spec.origin, ...(o.logo && { logo: abs(spec, o.logo) }) };
  for (const k of ['legalName', 'areaServed', 'address', 'identifier',
    'sameAs', 'foundingDate', 'founder', 'contactPoint']) {
    if (o[k]) node[k] = o[k];
  }
  if (spec.brand) node.brand = { '@id': id.brand };
  const out = [node];
  if (spec.brand) out.push({ '@type': 'Brand', '@id': id.brand,
    name: spec.brand, ...((o.brandLogo ?? o.logo)
      && { logo: abs(spec, o.brandLogo ?? o.logo) }) });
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
  if (pg.faq?.length) {
    const { '@context': _c, ...faq } = faqPage({ lang: pg.lang,
      items: pg.faq.map(([q, a]) => ({ q, a })) });
    out.push({ ...faq, '@id': `${url}#faq`, inLanguage: pg.lang,
      isPartOf: { '@id': id.site } });
  }
  if (pg.crumbs?.length) {
    const { '@context': _c, ...trail } = breadcrumbs(pg.crumbs
      .map(([name, item]) => ({ name, url: abs(spec, item) })), pg.lang);
    out.push(trail);
  }
  if (pg.service) out.push({ '@type': 'Service', '@id': `${url}#service`,
    url, inLanguage: pg.lang, provider: { '@id': id.org }, ...pg.service });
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
  ...(img && pg.imageAlt ? [['og:image:alt', pg.imageAlt]] : []),
  ...(img && pg.imageSize ? [['og:image:width', pg.imageSize[0]],
    ['og:image:height', pg.imageSize[1]]] : [])]
    .map(([k, v]) => `<meta property="${k}" content="${esc(v)}">`);
  const tw = [['twitter:card', 'summary_large_image'],
    ['twitter:title', pg.title], ['twitter:description', pg.description],
    ...(img ? [['twitter:image', img]] : [])]
    .map(([k, v]) => `<meta name="${k}" content="${esc(v)}">`);
  return [...(icon ? [icon] : []), ...og, ...tw, ldScript([...orgNodes(spec),
    ...pageNodes(spec, pg)])].join('\n');
}
