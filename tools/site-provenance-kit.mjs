// The licence text the delivery would read for a font id, from the
// folders org/asset-rights.json names.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');

export function hostRightsFont(font) {
  const { fontDirs } = JSON.parse(fs.readFileSync(path.join(root,
    'org/asset-rights.json'), 'utf8'));
  const found = fontDirs.map((d) => path.join(root, d, `${font}-OFL.txt`))
    .find((f) => fs.existsSync(f));
  return found ? fs.readFileSync(found, 'utf8') : '';
}
