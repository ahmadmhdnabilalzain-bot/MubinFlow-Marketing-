// Faces a concept names that the repository does not keep (LEDGER 4qe):
// the family is fetched from Google Fonts at preview time (css2 API with
// a modern browser User-Agent, the woff2 files from fonts.gstatic.com),
// for the weights the concept's scale uses and the Latin and Arabic
// subsets, and cached by family and weights under the order's
// docs/concept-preview/_fonts so five concepts do not fetch twice. Code
// writes the @font-face rules; a family Google Fonts does not serve is a
// fault in plain words. The network is one function, `fetchFont`, which
// a test replaces.
import fs from 'node:fs';
import path from 'node:path';
import { gatedFetch } from './usage.mjs';
import { fontCss, fontOf, writeFonts } from './preview-fonts.mjs';

const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, '
  + 'like Gecko) Chrome/124.0.0.0 Safari/537.36';
const SUBSETS = ['latin', 'arabic'];
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');

/** The real fetch: { status, body: Buffer }. */
export async function fetchFont(url) {
  // A free font download: gatedFetch passes a non-paid address through.
  const r = await gatedFetch(url, { headers: { 'user-agent': UA } });
  return { status: r.status, body: Buffer.from(await r.arrayBuffer()) };
}

const NAMED = [['thin', 100], ['extra[- ]?light', 200], ['light', 300],
  ['regular', 400], ['medium', 500], ['semi[- ]?bold', 600],
  ['extra[- ]?bold', 800], ['bold', 700], ['black', 900]];
const WORD = new RegExp('\\b(?:weights?|wght)\\s*[:=]?\\s*((?:[1-9]00\\b'
  + '(?:\\s*(?:,|;|\\/|and|&)\\s*)?)+)', 'gi');
const BEFORE = /\b([1-9]00)\s*[- ]?weight\b/gi;

/** The weights the concept's type names as weights: a number 100 to 900
 * beside a weight word, or a weight name (thin to black); always 400
 * and 700. A size and line-height pair such as "96/100" gives none. */
export function weightsOf(c) {
  const text = `${c.type?.families ?? ''} ${c.type?.scale ?? ''}`;
  const got = new Set([400, 700]);
  for (const m of text.matchAll(WORD)) {
    for (const n of m[1].match(/[1-9]00/g)) got.add(+n);
  }
  for (const m of text.matchAll(BEFORE)) got.add(+m[1]);
  for (const [name, n] of NAMED) {
    if (new RegExp(`\\b${name}\\b`, 'i').test(text)) got.add(n);
  }
  return [...got].sort((x, y) => x - y);
}

const BLOCK = new RegExp('/\\*\\s*([\\w-]+)\\s*\\*/\\s*@font-face\\s*'
  + '\\{([^}]*)\\}', 'g');

/** The faces of a css2 answer, by subset: { subset, weight, url, range }. */
export function facesOf(css) {
  return [...css.matchAll(BLOCK)].map(([, subset, body]) => ({ subset,
    weight: /font-weight:\s*([\d ]+);/.exec(body)?.[1].trim() ?? '400',
    url: /url\((https:[^)]+?\.woff2)\)/.exec(body)?.[1],
    range: /unicode-range:\s*([^;]+);/.exec(body)?.[1].trim() }))
    .filter((f) => SUBSETS.includes(f.subset) && f.url);
}

const cssUrl = (name, weights) => 'https://fonts.googleapis.com/css2?'
  + `family=${name.replace(/ /g, '+')}${weights ? `:wght@${weights
    .join(';')}` : ''}&display=swap`;

async function cssOfFamily(name, weights, fetchFont_) {
  let r = await fetchFont_(cssUrl(name, weights));
  // A family with one weight refuses the axis: ask for its default.
  if (r.status === 400) r = await fetchFont_(cssUrl(name, null));
  if (r.status !== 200) throw new Error(`Google Fonts does not serve the `
    + `family "${name}" (answer ${r.status})`);
  return r.body.toString('utf8');
}

/** One Google family's faces, files in the cache: [{ file, subset,
 * weight, range }] with `file` the cached path. Throws a plain reason. */
export async function googleFamily(name, weights, cache, fetchFont_) {
  const at = path.join(cache, `${slug(name)}-${weights.join('-')}`);
  const index = path.join(at, 'faces.json');
  if (fs.existsSync(index)) return JSON.parse(fs.readFileSync(index));
  const faces = facesOf(await cssOfFamily(name, weights, fetchFont_));
  if (faces.length === 0) throw new Error(`Google Fonts serves no Latin or `
    + `Arabic woff2 face of "${name}"`);
  fs.mkdirSync(at, { recursive: true });
  const out = [];
  for (const f of faces) {
    const r = await fetchFont_(f.url);
    if (r.status !== 200 || r.body.length === 0) throw new Error('Google '
      + `Fonts did not give the file of "${name}" (answer ${r.status})`);
    const file = path.join(at, `${slug(name)}-${f.subset}-${f.weight
      .replace(' ', '-')}.woff2`);
    fs.writeFileSync(file, r.body);
    out.push({ file, subset: f.subset, weight: f.weight, range: f.range });
  }
  fs.writeFileSync(index, JSON.stringify(out));
  return out;
}

const ruleOf = (name, f) => `@font-face{font-family:"${name}";src:url("fonts/${
  path.basename(f.file)}") format("woff2");font-weight:${f.weight};`
  + `font-style:normal;font-display:block;${f.range ? `unicode-range:${
    f.range};` : ''}}`;

/** Writes `<dir>/fonts` and `<dir>/fonts.css` for the named families:
 * the repository's catalogue first, then Google Fonts. `ctx`: { cache,
 * fetch, concept }. Returns { faults } in plain words. */
export async function writeAllFonts(root, dir, names, ctx) {
  const own = names.filter((n) => fontOf(n));
  writeFonts(root, dir, own);
  const faults = [];
  const rules = [];
  for (const name of names.filter((n) => !fontOf(n))) {
    try {
      const faces = await googleFamily(name, weightsOf(ctx.concept),
        ctx.cache, ctx.fetch);
      for (const f of faces) {
        fs.copyFileSync(f.file, path.join(dir, 'fonts',
          path.basename(f.file)));
        rules.push(ruleOf(name, f));
      }
    } catch (e) { faults.push(e.message); }
  }
  fs.appendFileSync(path.join(dir, 'fonts.css'), `${rules.join('\n')}\n`);
  return { faults, css: fontCss(own) };
}
