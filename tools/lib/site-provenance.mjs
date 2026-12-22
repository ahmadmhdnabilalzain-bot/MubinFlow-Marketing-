// What the build made, and from what (the zip's licence lines): our
// own fonts, and the icons cut from a picture. Kept in the order's
// folder, outside the site, for the host to file as asset records.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { ICON_FILES, MANIFEST } from './site-icons.mjs';

export const PROVENANCE = 'build-provenance.json';

const hashOf = (f) => crypto.createHash('sha256')
  .update(fs.readFileSync(f)).digest('hex');

/** The font id of a shipped file name (its licence file's stem). */
const FONTS = [[/^inter-latin-/, 'Inter'],
  [/^ibm-plex-sans-arabic-/, 'IBM-Plex-Sans-Arabic']];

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

/** The icons, only when cut from a picture: a drawn monogram has no
 * parent and gets no note, so its delivery is refused by name. */
function iconNotes(out, parent) {
  if (!parent || !fs.existsSync(path.join(out, parent))) return [];
  const parentSha256 = hashOf(path.join(out, parent));
  return ICON_FILES.filter((n) => n !== MANIFEST
    && fs.existsSync(path.join(out, n))).map((n) => ({ path: n,
    origin: 'derived', parent, parentSha256, step: 'site-icons',
    sha256: hashOf(path.join(out, n)) }));
}

/** Writes the notes of a built folder `out` beside it; `picture`: the
 * file the icons were cut from, as its path in the site, or null. */
export function noteProvenance(out, picture) {
  const notes = [...fontNotes(out), ...iconNotes(out, picture)];
  fs.writeFileSync(path.join(path.dirname(out), PROVENANCE),
    `${JSON.stringify(notes, null, 1)}\n`);
  return notes;
}
