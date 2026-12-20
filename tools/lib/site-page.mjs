// Reads one built HTML page for the search basics (LEDGER 4nj): title,
// description, canonical, language, headings, hreflang and JSON-LD.
// Plain text reading, no browser; a page that hides these behind
// scripts is the job of the rendered audit in packages/site-look.

const attrs = (tag) => {
  const o = {};
  for (const m of tag.matchAll(/([\w:-]+)\s*=\s*("([^"]*)"|'([^']*)')/g)) {
    o[m[1].toLowerCase()] = m[3] ?? m[4];
  }
  return o;
};
const tags = (html, name) => [...html.matchAll(
  new RegExp(`<${name}\\b[^>]*>`, 'gi'))].map((m) => attrs(m[0]));
const clean = (s) => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

function jsonLd(html) {
  const out = [];
  const re = /<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi;
  for (const m of html.matchAll(re)) {
    try {
      const v = JSON.parse(m[1]);
      out.push(...(Array.isArray(v) ? v : v['@graph'] ?? [v]));
    } catch { out.push({ invalid: true }); }
  }
  return out;
}

/** The facts of one page's source. */
export function readPage(html) {
  const metas = tags(html, 'meta');
  const meta = (n) => metas.find((m) => m.name?.toLowerCase() === n);
  const links = tags(html, 'link');
  const title = /<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  const root = tags(html, 'html')[0] ?? {};
  return {
    title: title ? clean(title[1]) : '',
    description: meta('description')?.content?.trim() ?? '',
    robots: (meta('robots')?.content ?? '').toLowerCase(),
    viewport: meta('viewport')?.content ?? '',
    canonical: links.find((l) => l.rel === 'canonical')?.href ?? '',
    lang: root.lang ?? '', dir: root.dir ?? '',
    h1: [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].length,
    alternates: links.filter((l) => l.rel === 'alternate' && l.hreflang)
      .map((l) => ({ lang: l.hreflang.toLowerCase(), href: l.href })),
    ld: jsonLd(html),
    imgNoAlt: tags(html, 'img').filter((i) => i.alt === undefined).length,
  };
}

export const noindex = (p) => /\bnoindex\b/.test(p.robots);
