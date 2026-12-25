// The client's typeface (LEDGER 5cu): the agent picks it, a client's own
// font is kept, two families at most. The faces are data: the shelf in
// site-fonts/shelf.json. The choice is the `typeface` of the brand
// record: { kind: 'own' | 'picked', latin, arabic, reason }.
import fs from 'node:fs';
import path from 'node:path';

const DIR = path.join(path.dirname(new URL(import.meta.url).pathname),
  'site-fonts');
export const SHELF = JSON.parse(fs.readFileSync(path.join(DIR,
  'shelf.json'), 'utf8'));
const byId = new Map(SHELF.map((f) => [f.id, f]));
const same = (a, b) => a.toLowerCase() === b.toLowerCase();

const NONE = 'no typeface is chosen: the creative director files it on the '
  + 'brand record (brand.typeface) before concepts';

/** The faults of one script's slot. */
function slot(id, script) {
  const f = byId.get(id);
  const word = script === 'arabic' ? 'an Arabic' : 'a Latin';
  if (!f) return [`typeface: "${id}" is not on the shelf`];
  return f.script === script ? [] : [`typeface: "${id}" is not ${word} face`];
}

/** A client's own fonts (brand.fonts) are kept: each must be on the
 * shelf and in the choice. */
function ownFaults(own, chosen) {
  return own.flatMap(({ name }) => {
    if (!SHELF.some((f) => same(f.family, name))) {
      return [`typeface: the client's own font "${name}" is not on the `
        + 'shelf: add its WOFF2 and licence to site-fonts/shelf.json'];
    }
    return chosen.some((f) => same(f.family, name)) ? []
      : [`typeface: the client's own font "${name}" is kept, not replaced`];
  });
}

/** { faces, faults } of a brand record; `arabic`: the site has Arabic. */
export function typefaceOf(brand, { arabic }) {
  const t = brand?.typeface;
  if (!t) {
    const own = ownFaults(brand?.fonts ?? [], []);
    const missing = own.filter((x) => x.includes('not on the shelf'));
    return { faces: [], faults: missing.length ? missing : [NONE] };
  }
  const faults = [...slot(t.latin, 'latin'),
    ...(t.arabic ? slot(t.arabic, 'arabic') : [])];
  if (arabic && !t.arabic) faults.push('typeface: no Arabic face is chosen');
  if (t.kind === 'picked' && !t.reason?.trim()) {
    faults.push('typeface: a picked pair is filed with its reason');
  }
  const faces = [t.latin, arabic ? t.arabic : null]
    .flatMap((id) => byId.get(id) ?? []);
  faults.push(...ownFaults(brand.fonts ?? [], faces));
  return { faces: faults.length ? [] : faces, faults };
}

export const familiesOf = (faces) => faces.map((f) => f.family.toLowerCase());

/** What a built site lacks of its chosen faces: the files, byte for byte,
 * their licences, and an Arabic face where a page is Arabic. */
export function chosenFaults(dir, pages, chosen) {
  const out = [];
  const html = pages.map((p) => fs.readFileSync(path.join(dir, p), 'utf8'));
  const at = path.join(dir, 'fonts');
  const shipped = fs.existsSync(at) ? fs.readdirSync(at) : [];
  if (html.some((h) => /<html[^>]*\blang="ar/.test(h))
    && !chosen.some((f) => f.script === 'arabic')) {
    out.push('fonts: an Arabic page and no face with Arabic letters');
  }
  for (const face of chosen) {
    if (!shipped.includes(`OFL-${face.licenceFile}.txt`)) {
      out.push(`fonts: the licence of ${face.family} is not beside it`);
    }
    for (const { file } of face.files) {
      const stem = file.replace(/\.woff2$/, '');
      const want = fs.readFileSync(path.join(DIR, file));
      const copy = shipped.find((n) => n.startsWith(`${stem}.`));
      if (!copy || !want.equals(fs.readFileSync(path.join(at, copy)))) {
        out.push(`fonts: the chosen face ${file} is not in /fonts`);
      }
    }
  }
  return out;
}

/** The file each language's headline is set in: what it is measured on. */
export const faceFiles = (faces) => Object.fromEntries(faces.map((f) => [
  f.script === 'arabic' ? 'ar' : 'en', path.join(DIR, f.files.at(-1).file)]));
