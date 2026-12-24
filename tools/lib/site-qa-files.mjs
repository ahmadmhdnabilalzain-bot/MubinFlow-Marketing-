// The file half of the site QA gate (W-WEB-FIX-SITE): what a built
// folder must hold beside its pages. Security headers in both host
// formats with the page's own policy enforced; the favicon set and the
// web manifest; self-hosted WOFF2 fonts, two families and three weights,
// SF fonts only through the system stack. Reads files only: no browser.
import fs from 'node:fs';
import path from 'node:path';
import { DISPLAY_NAMES, displayFaults, SHORT } from './site-fonts.mjs';
import { chosenFaults, familiesOf } from './site-typeface.mjs';

export const FAMILIES = ['inter', 'ibm plex sans arabic'];
const SYSTEM = ['-apple-system', 'system-ui', 'blinkmacsystemfont',
  'segoe ui', 'roboto', 'helvetica neue', 'arial', 'sans-serif', 'serif',
  'monospace', 'ui-monospace', 'ui-sans-serif', 'ui-serif', 'sfmono-regular',
  'menlo', 'consolas', 'courier new', 'georgia', 'inherit', 'initial'];
const SF = /\bSF[\s-]?(Pro|Arabic|Mono|Compact)|San Francisco|SFPro|SFArabic/i;
const read = (f) => fs.readFileSync(f, 'utf8');
const walk = (d, base = d) => fs.readdirSync(d, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name), base)
    : [path.relative(base, path.join(d, e.name))]));
const policy = (s) => new Set(s.split(';').map((x) => x.trim().replace(/\s+/g,
  ' ')).filter(Boolean));
const META = /http-equiv="Content-Security-Policy"\s+content="([^"]*)"/i;
const metaOf = (html) => META.exec(html)?.[1];

/** Header faults: both files, every header, the policy enforced. */
export function headerFaults(dir, pages) {
  const out = [];
  const need = [['Strict-Transport-Security', /max-age=\d{7,}/],
    ['X-Content-Type-Options', /nosniff/i], ['Referrer-Policy', /\S/],
    ['Permissions-Policy', /\S/], ['X-Frame-Options', /DENY/i],
    ['Content-Security-Policy', /frame-ancestors 'none'/]];
  for (const f of ['_headers', '.htaccess']) {
    const file = path.join(dir, f);
    if (!fs.existsSync(file)) {
      out.push(`headers: ${f} is missing`);
      continue;
    }
    const t = read(file);
    for (const [h, re] of need) if (!new RegExp(`${h}[": ]+[^\\n]*`, 'i')
      .test(t) || !re.test(t)) out.push(`headers: ${f} has no ${h}`);
    if (/Content-Security-Policy-Report-Only/i.test(t)) {
      out.push(`headers: ${f} holds a report-only policy; ours is enforced`);
    }
    if (!/immutable/.test(t)) out.push(`headers: ${f} has no long immutable `
      + 'caching for hashed files');
    if (!/max-age=(\d{1,3}|[1-5]\d\d|600)\b/.test(t)) out.push(
      `headers: ${f} has no short caching for HTML`);
    for (const p of pages) {
      const want = metaOf(read(path.join(dir, p)));
      if (!want) continue;
      const have = policy(t.split(/\n/).find((l) => l.includes(
        'Content-Security-Policy') && [...policy(want)].every((x) => l
        .includes(x))) ?? '');
      if (!have.size) out.push(`headers: ${f} holds no policy equal to the `
        + `meta policy of ${p}`);
    }
  }
  return out;
}

/** Icon faults: the files, the manifest, the head's links. */
export function iconFaults(dir, pages) {
  const out = [];
  const at = (n) => path.join(dir, n.replace(/^\//, ''));
  if (!fs.existsSync(at('favicon.ico')) || read(at('favicon.ico'))
    .length < 10) out.push('icons: favicon.ico is missing');
  let man;
  try { man = JSON.parse(read(at('site.webmanifest'))); } catch {
    out.push('icons: site.webmanifest is missing or not JSON');
  }
  if (man) {
    if (!man.name || !man.start_url) out.push('icons: the manifest has '
      + 'no name or start_url');
    for (const s of ['192x192', '512x512']) {
      const i = man.icons?.find((x) => x.sizes === s);
      if (!i || !fs.existsSync(at(i.src))) out.push(`icons: the manifest `
        + `names no ${s} icon that exists`);
    }
  }
  for (const p of pages) {
    const html = read(path.join(dir, p));
    const tags = [...html.matchAll(/<link\b[^>]*>/gi)].map((m) => m[0]);
    for (const rel of ['icon', 'manifest']) if (!tags.some((t) => new RegExp(
      `rel="${rel}"`).test(t))) out.push(`icons: ${p} has no ${rel} link`);
    for (const t of tags.filter((x) => /rel="(icon|manifest)"/
      .test(x))) {
      const href = /href="([^"]+)"/.exec(t)?.[1];
      if (href && href.startsWith('/') && !fs.existsSync(at(href
        .split('?')[0]))) out.push(`icons: ${p} links ${href}, which is `
        + 'not in the folder');
    }
  }
  return out;
}

/** Font faults: WOFF2 self-hosted, two families, three weights. */
export function fontFaults(dir, pages, chosen = null) {
  const out = chosen ? chosenFaults(dir, pages, chosen) : [];
  const families = chosen ? familiesOf(chosen) : FAMILIES;
  const css = (html) => [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)]
    .map((m) => m[1]).join('\n');
  const fams = new Set(), weights = new Set();
  for (const p of pages) {
    const c = css(read(path.join(dir, p)));
    const shown = [];
    for (const m of c.matchAll(/@font-face\s*\{([^}]*)\}/g)) {
      const fam = /font-family\s*:\s*["']?([^;"']+)/.exec(m[1])?.[1].trim();
      const w = /font-weight\s*:\s*(\d+)/.exec(m[1])?.[1];
      const src = /url\(([^)]+)\)/.exec(m[1])?.[1].replace(/["']/g, '');
      const name = fam?.replace(/\s+/g, ' ').toLowerCase();
      // the design direction's heading pair is checked on its own
      // (displayFaults); every other face is counted as before
      if (DISPLAY_NAMES.includes(name)) {
        shown.push({ family: name, src, weight: /font-weight\s*:\s*([^;]+)/
          .exec(m[1])?.[1].trim(), range: /unicode-range\s*:\s*([^;]+)/
          .exec(m[1])?.[1].replace(/\s+/g, '') });
      } else {
        fams.add(name);
        if (w) weights.add(w);
      }
      if (!src || !/^\/fonts\/[^/]+\.woff2$/.test(src)
        || !fs.existsSync(path.join(dir, src))) out.push(`fonts: ${p} `
        + `loads ${src ?? 'nothing'}; fonts are WOFF2 files in /fonts`);
    }
    const rest = c.replace(/@font-face\s*\{[^}]*\}/g, '');
    const lists = [...rest.matchAll(
      /(?:font-family|--[\w-]*font[\w-]*)\s*:\s*([^;{}]+)/gi)]
      .map((m) => m[1]);
    for (const m of rest.matchAll(SHORT)) lists.push(m[2]);
    for (const list of lists) {
      for (const raw of list.split(',')) {
        const n = raw.trim().replace(/^["']|["']$/g, '').replace(/\s+/g,
          ' ').toLowerCase();
        if (SF.test(n)) out.push(`fonts: ${p} names "${n}"; SF fonts are `
          + 'reached only through -apple-system and system-ui');
        else if (n && !families.includes(n) && !SYSTEM.includes(n)
          && !(shown.length && DISPLAY_NAMES.includes(n))
          && !n.startsWith('var(')) out.push(`fonts: ${p} names "${n}", `
          + 'which the site does not ship');
      }
    }
    out.push(...displayFaults(shown, dir));
  }
  fams.delete(undefined);
  const named = chosen ? 'a face of the chosen typeface'
    : 'Inter or IBM Plex Sans Arabic';
  for (const f of fams) if (!families.includes(f)) out.push(`fonts: `
    + `family "${f}" is not ${named}`);
  if (fams.size > 2) out.push(`fonts: ${fams.size} families (at most 2)`);
  if (weights.size > 3) out.push(`fonts: ${weights.size} weights (at most 3)`);
  const dirf = path.join(dir, 'fonts');
  if (fs.existsSync(dirf)) {
    for (const f of fs.readdirSync(dirf)) {
      if (/\.(ttf|otf|woff|eot)$/i.test(f) || SF.test(f)) out.push(
        `fonts: /fonts/${f} is not an allowed font file`);
    }
    if (fams.size && !fs.readdirSync(dirf).some((f) => /^OFL/.test(f))) {
      out.push('fonts: the OFL licence is not beside the fonts');
    }
  }
  return out;
}

/** Every file-level fault of a built folder. */
export function siteFileFaults(dir, chosen = null) {
  const pages = walk(dir).filter((f) => /\.html?$/.test(f)
    && !/^(fonts|img|assets)\//.test(f));
  return [...headerFaults(dir, pages), ...iconFaults(dir, pages),
    ...fontFaults(dir, pages, chosen)];
}
