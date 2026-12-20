// Reads one HTML page for the SEO and GEO gates (LEDGER 4tc): the
// served source only, no browser, no script run. Extends the basics of
// site-page.mjs with the headings and their answer blocks, links,
// images, FAQ pairs, dates, tables, JSON-LD and the social tags.
import { readPage } from './site-page.mjs';

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
export const decode = (s) => s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi,
  (m, e) => {
    if (e[0] === '#') {
      const n = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16)
        : parseInt(e.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    return ENT[e.toLowerCase()] ?? m;
  });
export const attrs = (tag) => {
  const o = {};
  for (const m of tag.matchAll(/([\w:-]+)\s*=\s*("([^"]*)"|'([^']*)')/g)) {
    o[m[1].toLowerCase()] = decode(m[3] ?? m[4]);
  }
  for (const m of tag.matchAll(/\s([\w:-]+)(?=[\s>/])(?!\s*=)/g)) {
    o[m[1].toLowerCase()] ??= '';
  }
  return o;
};
export const textOf = (h) => decode(h.replace(/<[^>]+>/g, ' '))
  .replace(/\s+/g, ' ').trim();
export const words = (s) => s.trim().split(/\s+/).filter(Boolean).length;
const dropHidden = (h) => h.replace(/<!--[\s\S]*?-->/g, ' ')
  .replace(/<(script|style|template|noscript)\b[\s\S]*?<\/\1>/gi, ' ');
const dropChrome = (h) => h
  .replace(/<(nav|footer|aside)\b[\s\S]*?<\/\1>/gi, ' ');

const tags = (html, name) => [...html.matchAll(
  new RegExp(`<${name}\\b[^>]*>`, 'gi'))].map((m) => attrs(m[0]));

function flowOf(html) {
  const out = [];
  const re = /<(h[1-6]|p|li|dt|dd|summary)\b[^>]*>([\s\S]*?)<\/\1>/gi;
  for (const m of html.matchAll(re)) {
    out.push({ tag: m[1].toLowerCase(), text: textOf(m[2]), at: m.index });
  }
  return out;
}

/** Each H1 and H2 with the paragraph that follows it (the answer). */
export function headingsOf(flow) {
  const out = [];
  flow.forEach((f, i) => {
    if (!/^h[12]$/.test(f.tag)) return;
    const next = flow[i + 1];
    out.push({ level: +f.tag[1], text: f.text,
      answer: next?.tag === 'p' ? next.text : null,
      next: next?.tag ?? null });
  });
  return out;
}

const FAQ_H = /faq|frequently asked|questions|الأسئلة|أسئلة/i;
export function faqOf(main) {
  const out = [];
  for (const m of main.matchAll(/<details\b[^>]*>([\s\S]*?)<\/details>/gi)) {
    const s = /<summary\b[^>]*>([\s\S]*?)<\/summary>/i.exec(m[1]);
    if (!s) continue;
    out.push({ q: textOf(s[1]),
      a: textOf(m[1].replace(s[0], ' ')) });
  }
  const flow = flowOf(main);
  let inFaq = false;
  flow.forEach((f, i) => {
    if (/^h[12]$/.test(f.tag)) inFaq = FAQ_H.test(f.text);
    if (inFaq && f.tag === 'h3' && flow[i + 1]?.tag === 'p') {
      out.push({ q: f.text, a: flow[i + 1].text });
    }
  });
  return out;
}

function ldNodes(html) {
  const out = [];
  const re = /<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi;
  for (const m of html.matchAll(re)) {
    try {
      const v = JSON.parse(m[1]);
      const list = Array.isArray(v) ? v : v['@graph'] ?? [v];
      for (const n of list) out.push({ ...n,
        '@context': n['@context'] ?? v['@context'] });
    } catch { out.push({ invalid: true }); }
  }
  return out;
}

function linksOf(html) {
  const out = [];
  for (const m of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const a = attrs(`<a ${m[1]}>`);
    const alt = /<img\b[^>]*\balt\s*=\s*["']([^"']+)["']/i.exec(m[2]);
    out.push({ href: a.href ?? null, rel: a.rel ?? '',
      text: textOf(m[2]) || a['aria-label'] || alt?.[1] || '',
      lang: a.hreflang ?? '' });
  }
  return out;
}

const meta = (html) => {
  const o = {};
  for (const t of tags(html, 'meta')) {
    const k = (t.property ?? t.name ?? '').toLowerCase();
    if (k) o[k] = t.content ?? '';
  }
  return o;
};

function bodyTop(html) {
  const b = /<body\b[^>]*>([\s\S]*)/i.exec(html)?.[1] ?? '';
  const i = b.search(/<h1\b/i);
  return i < 0 ? '' : b.slice(0, i);
}

/** The facts of one served page, for every gate. */
export function readSeoPage(html) {
  const base = readPage(html);
  const live = dropHidden(html);
  const body = /<body\b[^>]*>([\s\S]*)/i.exec(live)?.[1] ?? live;
  const mainM = /<main\b[^>]*>([\s\S]*?)<\/main>/i.exec(body);
  const main = dropChrome(mainM ? mainM[1] : body);
  const flow = flowOf(main);
  const text = textOf(body);
  const imgs = tags(html, 'img');
  return { ...base, meta: meta(html), text, words: words(text),
    headings: headingsOf(flow), flow,
    canonicals: tags(html, 'link').filter((l) => l.rel === 'canonical')
      .map((l) => l.href ?? ''),
    links: linksOf(live), imgs,
    sources: tags(html, 'source').map((s) => s.srcset ?? s.src ?? ''),
    icons: tags(html, 'link').filter((l) => /icon/.test(l.rel ?? '')),
    faq: faqOf(main), tables: (main.match(/<table\b/gi) ?? []).length,
    times: tags(html, 'time').filter((t) => t.datetime),
    article: /<article\b/i.test(html)
      || /article/.test(meta(html)['og:type'] ?? ''),
    rootEmpty: /<div[^>]*\bid=["'](root|app|__next|__nuxt)["'][^>]*>\s*<\/div>/i
      .test(html),
    emptyPanels: [...html.matchAll(
      /<(div|section)\b[^>]*role=["']tabpanel["'][^>]*>\s*<\/\1>/gi)].length
      + tags(html, 'div').filter((d) => d['data-content-url']
        || d['hx-get']).length,
    top: bodyTop(live), topRaw: bodyTop(html),
    redirect: /<meta[^>]+http-equiv=["']refresh["'][^>]*url=([^"'>\s]+)/i
      .exec(html)?.[1] ?? null,
    ids: [...html.matchAll(/\bid=["']([^"']+)["']/gi)].map((m) => m[1]),
    assets: [...tags(html, 'link').filter((l) => /stylesheet|modulepreload/
      .test(l.rel ?? '')).map((l) => l.href),
    ...tags(html, 'script').map((x) => x.src)].filter(Boolean),
    password: /<input\b[^>]*type=["']password["']/i.test(html),
    ldAll: ldNodes(html) };
}
