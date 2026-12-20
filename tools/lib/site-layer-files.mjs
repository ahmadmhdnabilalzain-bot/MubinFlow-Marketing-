// The root files of the technical layer (LEDGER 4tc): robots.txt,
// sitemap.xml, llms.txt, llms-full.txt and 404.html, from one spec
// (see site-layer.mjs). All of them are facts from the spec only.
const abs = (spec, p) => (/^https?:/.test(p) ? p : `${spec.origin}${p}`);

export const robots = (spec) => 'User-agent: *\nAllow: /\n\nSitemap: '
  + `${spec.origin}/sitemap.xml\n`;

export function sitemap(spec) {
  const alt = (pg) => (pg.alternates ?? []).map(([l, p]) => `    <xhtml:link `
    + `rel="alternate" hreflang="${l}"\n      href="${abs(spec, p)}"/>`)
    .join('\n');
  const urls = spec.pages.map((pg) => `  <url>\n    <loc>${abs(spec,
    pg.path)}</loc>\n${alt(pg)}\n  </url>`).join('\n');
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns='
    + '"http://www.sitemaps.org/schemas/sitemap/0.9"\n  xmlns:xhtml='
    + `"http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`;
}

const bullet = (spec, pg) => `- [${pg.title}](${abs(spec, pg.path)}): `
  + pg.description;

export function llms(spec) {
  const core = spec.pages.filter((p) => p.core !== false
    && p.lang === (spec.llmsLang ?? 'en'));
  return `# ${spec.brand ?? spec.org.name}\n\n> ${spec.summary}\n\n`
    + `Last updated: ${spec.now}\n\n## Core pages\n\n`
    + `${core.map((p) => bullet(spec, p)).join('\n')}\n\n## Full text\n\n`
    + `- [llms-full.txt](${spec.origin}/llms-full.txt): the facts of the `
    + 'site in one plain file.\n';
}

export function llmsFull(spec) {
  const facts = (spec.facts ?? []).map((f) => `- ${f}`).join('\n');
  return `# ${spec.brand ?? spec.org.name}\n\n> ${spec.summary}\n\n`
    + `Last updated: ${spec.now}\n\n## Facts\n\n${facts}\n\n## Pages\n\n`
    + `${spec.pages.map((p) => bullet(spec, p)).join('\n')}\n`;
}

export function notFound(spec) {
  const homes = spec.pages.filter((p) => p.home).map((p) => `<a href="${p
    .path}" lang="${p.lang}">${p.homeLabel ?? p.title}</a>`).join(' ');
  return '<!doctype html>\n<html lang="en" dir="ltr">\n<head>\n<meta '
    + 'charset="utf-8">\n<meta name="viewport" content="width=device-width,'
    + ' initial-scale=1">\n<meta name="robots" content="noindex">\n<title>'
    + `Page not found | ${spec.brand ?? spec.org.name}</title>\n</head>\n`
    + '<body>\n<main>\n<h1>This page does not exist</h1>\n<p>The address '
    + `may have moved or never existed. ${homes}</p>\n</main>\n</body>\n`
    + '</html>\n';
}

/** All root files as { name: text }. */
export const rootFiles = (spec) => ({ 'robots.txt': robots(spec),
  'sitemap.xml': sitemap(spec), 'llms.txt': llms(spec),
  'llms-full.txt': llmsFull(spec), '404.html': notFound(spec) });
