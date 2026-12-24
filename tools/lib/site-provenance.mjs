// What the build made, and from what (the zip's licence lines): our own
// fonts, the icons of the client's logo or our drawn monogram. Kept in the
// order's folder, outside the site, for the host to file as asset records.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { ICON_FILES, MANIFEST } from './site-icons.mjs';
import { SHELF } from './site-typeface.mjs';

export const PROVENANCE = 'build-provenance.json';

const hashOf = (f) => crypto.createHash('sha256')
  .update(fs.readFileSync(f)).digest('hex');

/** The font id of a shipped file name (its licence file's stem). */
const FONTS = [[/^inter-latin-/, 'Inter'],
  [/^ibm-plex-sans-arabic-/, 'IBM-Plex-Sans-Arabic'],
  // the heading faces of the design directions (site-fonts.mjs DISPLAY)
  [/^fraunces-latin-/, 'Fraunces'], [/^amiri-arabic-/, 'Amiri'],
  [/^bricolage-latin-/, 'Bricolage-Grotesque'],
  [/^kufi-arabic-/, 'Noto-Kufi-Arabic'],
  // the shelf's faces (site-fonts/shelf.json)
  ...SHELF.flatMap((f) => f.files.map((x) => [new RegExp(
    `^${x.file.replace(/(-\d00)?\.woff2$/, '')}[.-]`), f.licenceFile]))];

function fontNotes(out) {
  const dir = path.join(out, 'fonts');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).flatMap((name) => {
    const font = FONTS.find(([re]) => re.test(name))?.[1];
    return font && name.endsWith('.woff2') ? [{ path: `fonts/${name}`,
      origin: 'our-font', font,
      sha256: hashOf(path.join(dir, name)) }] : [];
  });
}

/** Where the logo stands on record: the client's upload, else a copy
 * of the very same bytes in the site. */
function logoRecord(out, logo) {
  const sha = hashOf(logo);
  const uploads = path.join(path.dirname(out), 'uploads');
  if (path.resolve(path.dirname(logo)) === path.resolve(uploads)) {
    return { parent: `uploads/${path.basename(logo)}`, parentSha256: sha };
  }
  const copy = fs.readdirSync(out, { recursive: true }).map(String)
    .find((n) => fs.statSync(path.join(out, n)).isFile()
      && !ICON_FILES.includes(n) && hashOf(path.join(out, n)) === sha);
  return copy ? { parent: copy.split(path.sep).join('/'),
    parentSha256: sha } : null;
}

/** The icons: cut from the logo, or drawn by our code when there is
 * none. A logo recorded nowhere gives no note: delivery names it. */
function iconNotes(out, logo) {
  const from = logo ? logoRecord(out, logo) : null;
  if (logo && !from) return [];
  const origin = logo ? 'derived' : 'code-made';
  return ICON_FILES.filter((n) => n !== MANIFEST
    && fs.existsSync(path.join(out, n))).map((n) => ({ path: n, origin,
    ...from, step: 'site-icons', sha256: hashOf(path.join(out, n)) }));
}

/** The site's pictures, by name without its ending and hash. */
function pictures(out) {
  const top = fs.readdirSync(out);
  const assets = fs.existsSync(path.join(out, 'assets'))
    ? fs.readdirSync(path.join(out, 'assets'))
      .map((n) => `assets/${n}`) : [];
  return [...top, ...assets].filter((p) => /\.(png|jpe?g)$/i.test(p))
    .map((p) => ({ path: p, base: path.basename(p).replace(/\.\w+$/, ''),
      sha256: hashOf(path.join(out, p)) }));
}

/** The resized copies in img/: `<name>.<parent hash>-<width>.<fmt>`
 * (site-images.mjs). A copy whose parent is not found gets no note. */
function variantNotes(out) {
  const dir = path.join(out, 'img');
  if (!fs.existsSync(dir)) return [];
  const all = pictures(out);
  return fs.readdirSync(dir).flatMap((name) => {
    const m = /^(.+)\.([0-9a-f]{8})-\d+\.(avif|webp)$/.exec(name);
    const from = m && all.find((p) => p.base === m[1]
      && p.sha256.startsWith(m[2]));
    return from ? [{ path: `img/${name}`, origin: 'derived',
      parent: from.path, parentSha256: from.sha256,
      step: 'optimise-pictures', sha256: hashOf(path.join(dir, name)) }]
      : [];
  });
}

/** Writes the notes of a built folder `out` beside it; `logo`: the
 * file the icons were cut from, or null for a drawn monogram. */
export function noteProvenance(out, logo) {
  const notes = [...fontNotes(out), ...iconNotes(out, logo),
    ...variantNotes(out)];
  fs.writeFileSync(path.join(path.dirname(out), PROVENANCE),
    `${JSON.stringify(notes, null, 1)}\n`);
  return notes;
}
