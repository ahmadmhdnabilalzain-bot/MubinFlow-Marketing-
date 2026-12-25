// What a client is handed of a generated film besides the film: the
// caption file and the licences of its music and fonts. The made
// records and retakes stay with the agency (ruled 24 December).
import fs from 'node:fs';
import path from 'node:path';
import { FONTS } from './captions-spec.mjs';

const root = new URL('../../packages/brand-kit/fonts/', import.meta.url);

function fontText(lang) {
  const font = FONTS[lang] ?? FONTS.en;
  const name = `${font.family.replace(/ /g, '')}-OFL.txt`;
  return `Font: ${font.family}, SIL Open Font License 1.1\n\n`
    + fs.readFileSync(new URL(name, root), 'utf8');
}

/** The names, in `dir`, of the files to hand over with the film. */
export function handed({ fin, id, dir }) {
  const parts = [], files = [];
  const bed = fin?.score?.verdict !== 'laid' && fin?.bed;
  if (bed?.verdict === 'laid') {
    const t = bed.track;
    parts.push(`Music: "${t.title}" by ${t.author}. ${t.licence} (public `
      + `domain dedication). Source: ${t.url}\n`);
  }
  if (fin?.captions?.verdict === 'burned') {
    files.push(...fin.captions.files.filter((f) => f.endsWith('.srt')));
    parts.push(fontText(fin.captions.lang));
  }
  if (parts.length) {
    fs.writeFileSync(path.join(dir, `${id}-licences.txt`),
      parts.join('\n'));
    files.push(`${id}-licences.txt`);
  }
  return files;
}
