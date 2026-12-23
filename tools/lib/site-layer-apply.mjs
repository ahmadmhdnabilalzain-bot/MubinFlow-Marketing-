// Applies the technical layer to a built folder (LEDGER 4tc): the root
// files, the head tags of each page, descriptive picture file names,
// and the 80-column wrap. Idempotent: a second run changes nothing.
// A file the build already has is kept; a page that already carries
// JSON-LD keeps its own tags.
import fs from 'node:fs';
import path from 'node:path';
import { headTags, wrapLines } from './site-layer.mjs';
import { rootFiles } from './site-layer-files.mjs';
import { nameProblem } from './seo-geo-g-links.mjs';
import { descriptionOf } from './site-layer-spec.mjs';

const slug = (s) => s.toLowerCase().normalize('NFKD')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function pageFile(dir, pg) {
  const p = path.join(dir, pg.path.replace(/^\//, ''));
  return /\.html?$/.test(p) ? p : path.join(p, 'index.html');
}

/** The path for `base` beside `src` that no file holds yet. */
function freeName(dir, src, base) {
  const at = (n) => `${path.dirname(src)}/${base}${n > 1 ? `-${n}` : ''}${
    path.extname(src)}`;
  let n = 1;
  while (fs.existsSync(path.join(dir, at(n).replace(/^\//, '')))) n += 1;
  return at(n);
}

/** Renames pictures with a generic name after their alt text; returns
 * the renames made, [{ from, to }] (paths from the folder root). */
export function renamePictures(dir, spec, files) {
  const made = [];
  for (const f of files) {
    const html = fs.readFileSync(f, 'utf8');
    for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
      const src = /\bsrc="([^"]+)"/.exec(m[0])?.[1];
      const alt = /\balt="([^"]+)"/.exec(m[0])?.[1];
      if (!src || !alt || !nameProblem(src) || /^https?:/.test(src)) continue;
      const base = slug(`${spec.brand ?? spec.org.name} ${alt}`);
      const old = path.join(dir, src.replace(/^\//, ''));
      if (base.split('-').length < 3 || !fs.existsSync(old)
        || made.some((x) => x.from === src)) continue;
      const to = freeName(dir, src, base);
      fs.renameSync(old, path.join(dir, to.replace(/^\//, '')));
      made.push({ from: src, to });
    }
  }
  return made;
}

const literal = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** `text` with a picture's path renamed where it stands whole: from the
 * folder root, beside the page or after the site's address, never as a
 * part of a longer path. */
export function renamed(text, { from, to }, origin = '') {
  const before = `(["'(=\\s,]${origin ? `|${literal(origin)}` : ''})`;
  return text.replace(new RegExp(`(?<=${before}(?:\\.{0,2}/)*)${
    literal(from)}(?=["')\\s,?#<]|$)`, 'g'), () => to);
}

/** Applies the layer; returns what it did, for the build record. */
export function applyTechnicalLayer(dir, spec) {
  const did = { files: [], pages: [], renamed: [] };
  for (const [name, text] of Object.entries(rootFiles(spec))) {
    const f = path.join(dir, name);
    if (!fs.existsSync(f)) { fs.writeFileSync(f, text); did.files.push(name); }
  }
  const files = spec.pages.map((pg) => [pg, pageFile(dir, pg)])
    .filter(([, f]) => fs.existsSync(f));
  did.renamed = renamePictures(dir, spec, files.map(([, f]) => f));
  for (const [pg, f] of files) {
    let html = fs.readFileSync(f, 'utf8');
    for (const r of did.renamed) html = renamed(html, r, spec.origin);
    const need = [];
    if (!/rel="canonical"/.test(html)) need.push(`<link rel="canonical" `
      + `href="${spec.origin}${pg.path}">`);
    if (!/name="description"/.test(html)) need.push('<meta name="description"'
      + ` content="${pg.description.replace(/"/g, '&quot;')}">`);
    if (need.length) {
      html = html.replace('</head>', `${need.join('\n')}\n</head>`);
    }
    // the block of filed facts (facts-ld.mjs) is not the page's own
    if (!/application\/ld\+json(?!" data-mf-facts)/.test(html)) {
      const moved = did.renamed.find((r) => r.from === pg.image);
      const page = moved ? { ...pg, image: moved.to } : pg;
      html = html.replace('</head>', `${headTags(spec, page)}\n</head>`);
      did.pages.push(pg.path);
    }
    fs.writeFileSync(f, wrapLines(html));
  }
  return did;
}

/** What the layer writes with no address: the description of each page
 * (no origin in it). The files and tags that need the origin wait for
 * the handover, when the client names the domain. Idempotent. */
export function applyPageBasics(dir) {
  const done = [];
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name))
      : [path.join(d, e.name)]));
  for (const f of walk(dir).filter((x) => /\.html?$/.test(x)
    && !/(^|\/)404\.html$/.test(x))) {
    let html = fs.readFileSync(f, 'utf8');
    const description = descriptionOf(html);
    if (/name="description"/.test(html) || !description) continue;
    html = html.replace('</head>', '<meta name="description" content="'
      + `${description.replace(/"/g, '&quot;')}">\n</head>`);
    fs.writeFileSync(f, wrapLines(html));
    done.push(path.relative(dir, f));
  }
  return done;
}
