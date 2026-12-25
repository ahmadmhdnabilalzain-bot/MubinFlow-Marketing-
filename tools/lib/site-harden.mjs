// The hardening step of a build (W-WEB-FIX-SITE): after the technical
// layer, every page of the built folder gets the self-hosted fonts, the
// favicon set and manifest, responsive pictures, CSS repairs for the
// targets and text the browser read, and the folder gets its `_headers`
// and `.htaccess`. Idempotent: the block it writes is taken off first.
// It adds and mends; it never removes a block, motion, 3D or film.
import fs from 'node:fs';
import path from 'node:path';
import { installFonts, rewriteFamilies } from './site-fonts.mjs';
import { hexOf, iconTags, makeIcons } from './site-icons.mjs';
import { noteProvenance } from './site-provenance.mjs';
import { optimisePictures } from './site-images.mjs';
import { headersFile, htaccessFile, metaCsp } from './site-headers.mjs';
import { measurePage, repairRules } from './site-repair.mjs';
import { wrapLines } from './site-layer.mjs';

const START = '<!-- mf-harden:start -->';
const END = '<!-- mf-harden:end -->';
const BLOCK = new RegExp(`${START}[\\s\\S]*?${END}\\n?`, 'g');
const walk = (d, base = d) => fs.readdirSync(d, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name), base)
    : [path.relative(base, path.join(d, e.name))]));
const pagesOf = (dir) => walk(dir).filter((f) => /\.html?$/.test(f)
  && !/^(fonts|img|assets)\//.test(f));

/** The head block of a page: its marks, the fonts, the icons, the CSS. */
const block = (fonts, tags, rules) => [START, ...tags,
  ...fonts.preload.map((h) => `<link rel="preload" href="${h}" as="font" `
    + 'type="font/woff2" crossorigin>'),
  `<style data-mf-harden>\n${[...fonts.css, ...rules].join('\n')}\n</style>`,
  END, ''].join('\n');

/** A CSP meta that names the manifest (a manifest is blocked by a
 * policy that forbids everything else). */
const CSP = /(http-equiv="Content-Security-Policy"\s+content=")([^"]*)"/i;
const withManifest = (html) => html.replace(CSP, (m, a, v) => (
  /manifest-src/.test(v) ? m : `${a}${v.replace(/;?\s*$/, '')}; `
    + 'manifest-src \'self\'"'));

/** Apple's icon link on the site's address is made a root path, so no
 * policy of a host that is not the site blocks it. */
const TOUCH = /(rel="apple-touch-icon"\s+href=")https?:\/\/[^/"]+(\/[^"]*)"/i;
const touchRoot = (html) => html.replace(TOUCH, '$1$2"');

const wrapRule = (r) => {
  const out = [];
  let rest = r;
  while (rest.length > 78) {
    const at = rest.lastIndexOf(' ', 78);
    if (at < 1) break;
    out.push(rest.slice(0, at));
    rest = rest.slice(at + 1);
  }
  return [...out, rest].join('\n');
};

async function one(dir, f, fonts, state) {
  const file = path.join(dir, f);
  // one icon set, ours: a link the page brought is taken off
  let html = fs.readFileSync(file, 'utf8').replace(BLOCK, '')
    .replace(/<link\b[^>]*\brel="(shortcut )?(icon|manifest)"[^>]*>\n?/gi,
      '');
  html = touchRoot(withManifest(rewriteFamilies(html, state.typeface)));
  const put = (tags, rules) => fs.writeFileSync(file, wrapLines(html
    .replace('</head>', `${block(fonts, tags, rules)}</head>`)));
  // a page without the share tags (the 404 page) gets the touch icon
  // and, with an address, the share picture
  const share = (c) => [...iconTags(c), ...(/rel="apple-touch-icon"/.test(html)
    ? [] : ['<link rel="apple-touch-icon" href="/apple-touch-icon.png">']),
  ...(/og:image/.test(html) || !state.hero ? [] : [`<meta property="og:image"
 content="${state.hero}">`])];
  put(share(state.color ?? '#000000'), []);
  if (!/data-mf-block|<main|<h1/.test(html) || /(^|\/)404\.html$/.test(f)) {
    return { file: f, csp: metaCsp(html), rules: 0 };
  }
  const m = await measurePage(dir, f).catch(() => null);
  if (!m) return { file: f, csp: metaCsp(html), rules: 0 };
  state.look ??= m.look;
  state.color = hexOf(m.look.bg);
  html = await optimisePictures(dir, html, m.pictures);
  const rules = repairRules(m).map(wrapRule);
  put(share(state.color), rules);
  // a second read settles what the first repair moved
  const m2 = await measurePage(dir, f);
  const more = repairRules({ ...m2, text: [] }).map(wrapRule);
  if (more.length) put(share(state.color), [...rules, ...more]);
  return { file: f, csp: metaCsp(html), rules: rules.length + more.length };
}

/** Hardens the folder; returns what was done, for the build record. */
export async function hardenSite(dir, { name, origin, logo = null,
  typeface = null }) {
  // 5cu, 5cx: no default face; the client's choice, or no site
  if (!typeface?.length) {
    throw new Error('harden: no typeface is chosen (brand.typeface)');
  }
  const files = pagesOf(dir);
  // the Arabic face only where a page is Arabic
  const arabic = files.some((f) => /<html[^>]*\blang="ar|[\u0600-\u06FF]/
    .test(fs.readFileSync(path.join(dir, f), 'utf8')));
  const fonts = installFonts(dir, arabic, null,
    typeface.filter((f) => arabic || f.script !== 'arabic'));
  const hero0 = fs.readdirSync(dir).find((x) => /-hero-picture\./.test(x));
  const hero = origin && hero0 ? `${origin}/${hero0}` : null;
  const state = { typeface, hero };
  const pages = [];
  // the page that paints is read first: it sets the site's colours
  files.sort((a, b) => (/(^|\/)404\.html$/.test(a) ? 1 : 0)
    - (/(^|\/)404\.html$/.test(b) ? 1 : 0));
  for (const f of files) pages.push(await one(dir, f, fonts, state));
  const look = state.look ?? { bg: [0, 0, 0], fg: [255, 255, 255] };
  noteProvenance(dir, await makeIcons(dir, { name, look, from: logo }));
  const blocks = [...new Set(files.flatMap((f) => [...fs.readFileSync(
    path.join(dir, f), 'utf8').matchAll(/data-mf-block="([^"]+)"/g)]
    .map((x) => x[1])))];
  fs.writeFileSync(path.join(dir, '_headers'), headersFile(pages, blocks));
  fs.writeFileSync(path.join(dir, '.htaccess'),
    htaccessFile(pages, blocks));
  return { pages: pages.length, rules: pages.reduce((n, p) => n
    + p.rules, 0), origin };
}
