// The faces a concept preview may set (LEDGER 4qe): each is a licensed
// font file kept in this repository, so the page loads it from its own
// folder and never reaches the network. Code, not the maker, writes the
// @font-face rules and copies the files; a family outside the list has
// no face to load, and a default or fallback face is a fault.
import fs from 'node:fs';
import path from 'node:path';

const LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,'
  + 'U+02DC,U+2000-206F,U+20AC,U+2122';
const ARABIC = 'U+0600-06FF,U+0750-077F,U+0870-088E,U+FB50-FDFF,'
  + 'U+FE70-FEFF,U+200C-200E';
const KIT = 'packages/brand-kit/fonts/web';
const SOC = 'packages/social-templates/fonts';
const PLEX = 'packages/studio/assets/fonts';

/** The catalogue: family, script, weights and where each file is. */
export const FONTS = [
  { family: 'Inter', script: 'latin', range: LATIN, faces: [
    { file: `${KIT}/inter-latin-wght.woff2`, weight: '100 900' }] },
  { family: 'Noto Sans Arabic', script: 'arabic', range: ARABIC, faces: [
    { file: `${KIT}/noto-sans-arabic-arabic-wght.woff2`,
      weight: '100 900' }] },
  { family: 'Fraunces', script: 'latin', faces: [
    { file: `${SOC}/fraunces.woff2`, weight: '100 900' }] },
  { family: 'Bricolage Grotesque', script: 'latin', faces: [
    { file: `${SOC}/bricolage.woff2`, weight: '200 800' }] },
  { family: 'Roboto Flex', script: 'latin', faces: [
    { file: `${SOC}/roboto-flex.woff2`, weight: '100 1000' }] },
  { family: 'Noto Kufi Arabic', script: 'arabic', faces: [
    { file: `${SOC}/kufi.woff2`, weight: '100 900' }] },
  { family: 'IBM Plex Sans', script: 'latin', faces: [
    { file: `${PLEX}/IBMPlexSans-Regular.woff2`, weight: '400' },
    { file: `${PLEX}/IBMPlexSans-Bold.woff2`, weight: '700' }] },
  { family: 'IBM Plex Sans Arabic', script: 'arabic', faces: [
    { file: `${PLEX}/IBMPlexSansArabic-Regular.woff2`, weight: '400' },
    { file: `${PLEX}/IBMPlexSansArabic-Bold.woff2`, weight: '700' }] },
];

const key = (s) => String(s).replace(/["']/g, '').trim().toLowerCase();

/** The catalogue entry of a family name (any case, quotes ignored). */
export const fontOf = (name) => FONTS.find((f) => key(f.family) === key(name));

/** The families in the words the maker is told. */
export const fontList = () => FONTS.map((f) => `${f.family} (${f.script})`)
  .join(', ');

const rule = (f, face, dir) => `@font-face{font-family:"${f.family}";`
  + `src:url("fonts/${path.basename(face.file)}") format("woff2");`
  + `font-weight:${face.weight};font-style:normal;font-display:block;`
  + `${f.range ? `unicode-range:${f.range};` : ''}}`;

/** The @font-face rules of the named families, as one stylesheet. */
export function fontCss(names) {
  const used = [...new Set(names.map(fontOf).filter(Boolean))];
  return `${used.flatMap((f) => f.faces.map((x) => rule(f, x))).join('\n')}\n`;
}

/** Copies the files of the named families into `<dir>/fonts` and writes
 * `<dir>/fonts.css`; the files copied. `root`: the repository root. */
export function writeFonts(root, dir, names) {
  const used = [...new Set(names.map(fontOf).filter(Boolean))];
  const out = path.join(dir, 'fonts');
  fs.mkdirSync(out, { recursive: true });
  const copied = [];
  for (const f of used) {
    for (const x of f.faces) {
      fs.copyFileSync(path.join(root, x.file), path.join(out,
        path.basename(x.file)));
      copied.push(path.basename(x.file));
    }
  }
  fs.writeFileSync(path.join(dir, 'fonts.css'), fontCss(names));
  return copied;
}
