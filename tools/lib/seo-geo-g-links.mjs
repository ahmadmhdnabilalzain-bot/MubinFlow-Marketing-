// Media, link and metadata gates of the SEO and GEO blacklist (LEDGER
// 4tc): image names and alt text (76, 77), anchors (83), titles and
// descriptions (86, 87), broken links (98), and the lab vitals (9).
import fs from 'node:fs';
import path from 'node:path';
import { indexable, internalLinks, msg, rx } from './seo-geo-util.mjs';
import { budgetProblems } from './site-vitals.mjs';

const GENERIC_WORD = new Set(['img', 'image', 'photo', 'pic', 'picture',
  'hero', 'banner', 'final', 'copy', 'untitled', 'screenshot', 'dsc',
  'new', 'temp', 'test', 'asset', 'graphic', 'file', 'download', 'wide',
  'tall', 'en', 'ar', 'v', 'webp', 'png', 'jpg', 'jpeg', 'svg']);

export function nameProblem(src) {
  const base = decodeURIComponent((src ?? '').split(/[?#]/)[0].split('/')
    .pop()).replace(/\.[a-z0-9]+$/i, '');
  const parts = base.toLowerCase().split(/[-_ .]+/).filter(Boolean);
  const real = parts.filter((w) => !GENERIC_WORD.has(w) && !/^v?\d+x?\d*$/
    .test(w) && !/^\d+x\d+$/.test(w) && !/^[0-9a-f]{8,}$/.test(w));
  if (/^(img|dsc|image|photo)[-_ ]?\d+/i.test(base)) return 'a camera name';
  return real.length >= 2 ? null : 'not a descriptive name (want at '
    + 'least two meaningful words)';
}

const content = (pg) => pg.p.imgs.filter((i) => i.src
  && !/^data:/.test(i.src));
export const imageNames = (site) => indexable(site).flatMap((pg) => [
  ...content(pg).map((i) => i.src),
  ...(pg.p.meta['og:image'] ? [pg.p.meta['og:image']] : [])]
  .map((s) => [s, nameProblem(s)]).filter(([, b]) => b)
  .map(([s, b]) => msg(pg.url, `image file ${s.split('/').pop()}: ${b}`)));

const decorative = (i) => i.role === 'presentation' || i.role === 'none'
  || i['aria-hidden'] === 'true';
export const imageAlt = (site) => indexable(site).flatMap((pg) =>
  content(pg).flatMap((i) => {
    const a = (i.alt ?? '').trim();
    const at = `${pg.url} ${i.src}`;
    if (i.alt === undefined) return [msg(at, 'image has no alt')];
    if (a === '') return decorative(i) ? [] : [msg(at, 'empty alt on '
      + 'an image not marked decorative (role="presentation")')];
    const e = [];
    if (a.length > 125) e.push(msg(at, 'alt is over 125 characters'));
    if ((a.match(/,/g) ?? []).length >= 4) e.push(msg(at,
      'alt reads as a keyword list'));
    const seen = {};
    for (const w of a.toLowerCase().split(/\s+/).filter((x) => x.length > 3)) {
      seen[w] = (seen[w] ?? 0) + 1;
    }
    if (Object.values(seen).some((n) => n >= 3)) e.push(msg(at,
      'alt repeats a word three times'));
    return e;
  }));

const VAGUE = rx(['^(click here|here|read more|more|learn more|this link'
  + '|link|details|اضغط هنا|هنا|اقرأ المزيد|المزيد|اعرف المزيد|رابط)'
  + '\\.?$']);
export const anchors = (site) => indexable(site).flatMap((pg) =>
  internalLinks(site, pg).flatMap((l) => {
    const t = l.text.trim();
    if (t === '') return [msg(pg.url, `link to ${l.url} has no text`)];
    return VAGUE.test(t) ? [msg(pg.url, `anchor "${t}" says nothing `
      + `about ${l.url}`)] : [];
  }));

export const MAX_TITLE = 60;
export const MAX_DESC = 155;
const len = (s) => Array.from(s).length;
export const metaLengths = (site) => indexable(site).flatMap((pg) => {
  const e = [];
  const { title, description } = pg.p;
  if (!title) e.push(msg(pg.url, 'no title'));
  else if (len(title) > MAX_TITLE) e.push(msg(pg.url,
    `title is ${len(title)} characters, want at most ${MAX_TITLE}`));
  if (!description) e.push(msg(pg.url, 'no meta description'));
  else if (len(description) > MAX_DESC) e.push(msg(pg.url,
    `description is ${len(description)} characters, want at most `
    + `${MAX_DESC}`));
  return e;
});

export const uniqueMeta = (site) => {
  const e = [];
  for (const k of ['title', 'description']) {
    const seen = new Map();
    for (const pg of indexable(site)) {
      const v = pg.p[k].trim().toLowerCase();
      if (!v) continue;
      if (seen.has(v)) e.push(msg(pg.url, `${k} repeats ${seen.get(v)}`));
      else seen.set(v, pg.url);
    }
  }
  return e;
};

export const brokenLinks = (site) => site.pages.flatMap((pg) => {
  const e = [];
  const app = site.config.appPrefixes ?? [];
  for (const l of internalLinks(site, pg)) {
    if (app.some((a) => new URL(l.url).pathname.startsWith(a))) continue;
    const st = site.statuses[l.url];
    if (st !== undefined && st !== 200) e.push(msg(pg.url,
      `link ${l.url} answers ${st}`));
  }
  for (const i of pg.p.imgs) {
    if (!i.src || /^data:/.test(i.src)) continue;
    try {
      const u = new URL(i.src, pg.url);
      const st = site.statuses[u.href];
      if (u.origin === site.origin && st !== undefined && st !== 200) {
        e.push(msg(pg.url, `image ${i.src} answers ${st}`));
      }
    } catch { /* not an address */ }
  }
  return e;
});

/** Lab vitals from a Lighthouse JSON file or folder (item 9). */
export function vitalsFrom(p) {
  if (!p || !fs.existsSync(p)) return null;
  const files = fs.statSync(p).isDirectory()
    ? fs.readdirSync(p).filter((f) => f.endsWith('.json'))
      .map((f) => path.join(p, f)) : [p];
  return files.flatMap((f) => budgetProblems(JSON.parse(
    fs.readFileSync(f, 'utf8'))).map((m) => msg('lighthouse', m)));
}
