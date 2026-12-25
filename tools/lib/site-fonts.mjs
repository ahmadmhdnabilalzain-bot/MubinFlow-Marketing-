// Fonts of a built site (W-WEB-FIX-SITE, item 10): Inter and IBM Plex
// Sans Arabic, both under the SIL Open Font License, self-hosted as
// WOFF2 in /fonts with the licence beside them. Two families, three
// weights (400, 500, 600). SF Pro and SF Arabic are never shipped: they
// are reached only through the system stack (-apple-system, system-ui),
// so every font-family of the page is rewritten to this one stack.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const SRC = path.join(path.dirname(new URL(import.meta.url).pathname),
  'site-fonts');
export const FONT_DIR = 'fonts';
export const WEIGHTS = [400, 500, 600];
export const FAMILIES = ['Inter', 'IBM Plex Sans Arabic'];
// names written bare: a long line may be broken at a space, and a
// newline inside a quoted name would drop the whole declaration
export const STACK = 'Inter,IBM Plex Sans Arabic,-apple-system,'
  + 'system-ui,Segoe UI,sans-serif';
const FACES = [
  { family: 'Inter', file: 'inter-latin', range: 'U+0000-00FF,U+0131,'
    + 'U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,'
    + 'U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD' },
  { family: 'IBM Plex Sans Arabic', file: 'ibm-plex-sans-arabic-arabic',
    range: 'U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0897-08E1,'
    + 'U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,'
    + 'U+FE70-FE74,U+FE76-FEFC' }];

const RANGES = { latin: FACES[0].range, arabic: FACES[1].range };

/** The display pair of each design direction (blocks/direction.mjs): the
 * Latin and the Arabic face its headings are set in. Precision sets them
 * in the text faces. Each file has its licence beside it. */
export const DISPLAY = {
  editorial: [['MfDisplay', 'fraunces-latin-600', 600, 'Fraunces'],
    ['MfDisplayAr', 'amiri-arabic-700', 700, 'Amiri']],
  cinematic: [['MfDisplay', 'bricolage-latin-700', 700,
    'Bricolage-Grotesque'], ['MfDisplayAr', 'kufi-arabic-700', 700,
    'Noto-Kufi-Arabic']],
};

const hashOf = (b) => crypto.createHash('sha256').update(b).digest('hex')
  .slice(0, 8);
const rangeOf = (family) => FACES[family === 'MfDisplay' ? 0 : 1].range;
const filedName = (file) => `${file}.${hashOf(fs.readFileSync(path.join(SRC,
  `${file}.woff2`)))}.woff2`;

/** The display families a page may name. */
export const DISPLAY_NAMES = ['mfdisplay', 'mfdisplayar'];

/** Why a page's display faces are not one direction's filed pair; [] when
 * they are. `faces`: [{ family, weight, src, range }] of the display
 * families a page declares; `dir`: the site's folder. A face must be the
 * filed file byte for byte (so its subset and size are the filed ones),
 * at the filed weight and range. */
export function displayFaults(faces, dir) {
  const fits = (pair) => faces.every((f) => {
    const row = pair.find(([name]) => name.toLowerCase() === f.family);
    if (!row) return false;
    const [name, file, weight] = row;
    const at = path.join(dir, f.src ?? '');
    return f.src === `/${FONT_DIR}/${filedName(file)}`
      && f.weight === String(weight) && f.range === rangeOf(name)
      && fs.existsSync(at) && `${file}.${hashOf(fs.readFileSync(at))
      }.woff2` === filedName(file);
  });
  const once = new Set(faces.map((f) => f.family)).size === faces.length;
  return !faces.length || (once && Object.values(DISPLAY).some(fits)) ? []
    : ['fonts: the heading faces are not one filed pair of a direction'];
}

/** Copies the fonts into dir/fonts under hashed names; returns the
 * @font-face CSS (one rule a line) and the files to preload. Latin
 * only, unless `arabic` (a page of the site is Arabic). Only the 400
 * weight of the face the first paint uses is preloaded; the others
 * load when the text needs them, with font-display swap. */
export function installFonts(dir, arabic = false, direction = null,
  chosen = null) {
  if (chosen) return installChosen(dir, chosen, arabic);
  const to = path.join(dir, FONT_DIR);
  fs.mkdirSync(to, { recursive: true });
  const css = [];
  const preload = [];
  for (const f of FACES.filter((x) => arabic || x.family === 'Inter')) {
    for (const w of WEIGHTS) {
      const buf = fs.readFileSync(path.join(SRC, `${f.file}-${w}.woff2`));
      const name = `${f.file}-${w}.${hashOf(buf)}.woff2`;
      fs.writeFileSync(path.join(to, name), buf);
      css.push(`@font-face{font-family:${f.family};font-style:normal;`
        + `font-weight:${w};font-display:swap;font-synthesis:none;`
        + `src:url(/${FONT_DIR}/${name}) format("woff2");`
        + `unicode-range:${f.range}}`);
      const first = arabic ? f.family !== 'Inter' : f.family === 'Inter';
      if (first && w === 400) preload.push(`/${FONT_DIR}/${name}`);
    }
  }
  const shown = (DISPLAY[direction] ?? [])
    .filter((f) => arabic || f[0] === 'MfDisplay');
  for (const [family, file, weight] of shown) {
    const buf = fs.readFileSync(path.join(SRC, `${file}.woff2`));
    const name = `${file}.${hashOf(buf)}.woff2`;
    fs.writeFileSync(path.join(to, name), buf);
    const range = rangeOf(family);
    css.push(`@font-face{font-family:${family};font-weight:${weight};`
      + `font-display:swap;src:url(/${FONT_DIR}/${name}) format("woff2");`
      + `unicode-range:${range}}`);
    // headings paint first: a late face would move the page
    if (arabic || family === 'MfDisplay') {
      preload.push(`/${FONT_DIR}/${name}`);
    }
  }
  const text = arabic ? ['Inter', 'IBM-Plex-Sans-Arabic'] : ['Inter'];
  for (const l of [...text, ...shown.map((f) => f[3])]) {
    fs.copyFileSync(path.join(SRC, `${l}-OFL.txt`),
      path.join(to, `OFL-${l}.txt`));
  }
  return { css, preload };
}

/** The chosen faces of a client (site-typeface.mjs), and only those,
 * each with its licence: one @font-face a file. */
function installChosen(dir, chosen, arabic) {
  const to = path.join(dir, FONT_DIR);
  fs.mkdirSync(to, { recursive: true });
  const css = [];
  const preload = [];
  for (const face of chosen) {
    for (const { file, weight } of face.files) {
      const name = filedName(file.replace(/\.woff2$/, ''));
      fs.copyFileSync(path.join(SRC, file), path.join(to, name));
      css.push(`@font-face{font-family:${face.family};font-style:normal;`
        + `font-weight:${weight};font-display:swap;font-synthesis:none;`
        + `src:url(/${FONT_DIR}/${name}) format("woff2");`
        + `unicode-range:${RANGES[face.script]}}`);
      // the face the first paint uses, at its 400 weight
      if ((face.script === 'arabic') === arabic
        && parseInt(weight, 10) === 400) preload.push(`/${FONT_DIR}/${name}`);
    }
    fs.copyFileSync(path.join(SRC, `${face.licenceFile}-OFL.txt`),
      path.join(to, `OFL-${face.licenceFile}.txt`));
  }
  return { css, preload };
}

/** The stack of a page set in chosen faces. */
const stackOf = (chosen) => (chosen ? [...chosen.map((f) => f.family),
  '-apple-system', 'system-ui', 'Segoe UI', 'sans-serif'].join(',') : STACK);

const LIST = /serif|sans|system|-apple|["']/i;
/** `font: <size>[/<line>] <families>`: the part after the size. */
const UNIT = '[\\d.]+(?:px|rem|em|%|pt)';
const WORD = '(?:(?:[a-z-]+|\\d00)\\s+)*';
export const SHORT = new RegExp(`(\\bfont\\s*:\\s*${WORD}${UNIT}`
  + `(?:\\s*\\/\\s*${UNIT}?)?\\s+)([^;{}]+)`, 'gi');
/** The page's font stacks, every one the site stack (a monospace stack
 * stays). Custom properties named for a font are read the same way. */
export function rewriteFamilies(html, chosen = null) {
  const stack = (v) => (/mono/i.test(v) || !LIST.test(v) ? v
    : ` ${stackOf(chosen)}`);
  // a chosen typeface sets the headings too: no other face is shipped
  const page = chosen ? html.replace(/(--mf-display\s*:)[^;{}]+/g,
    `$1${stackOf(chosen)}`) : html;
  return page
    .replace(SHORT, (m, k, v) => k + stack(v).trim())
    .replace(/(font-family\s*:)([^;{}]+)/gi, (m, k, v) => k + stack(v))
    .replace(/(--[\w-]*font[\w-]*\s*:)([^;{}]+)/gi, (m, k, v) => k
      + stack(v));
}
