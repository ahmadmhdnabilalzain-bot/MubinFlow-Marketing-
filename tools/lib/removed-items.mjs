// Counts, per pack file, the lines naming an item we no longer make.
// Source lists are citations of others' pages and are not counted. The
// studies of published work count as one folder row.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '../..');
const WORDS = new RegExp(['\\bbrochures?\\b', '\\bflyers?\\b',
  '\\bleaflets?\\b', '\\bpodcasts?\\b', '\\bpress ads?\\b',
  '\\broll-ups?\\b', 'company profile', 'vehicle wrap', '\\bbooklets?\\b',
  '\\bannual reports?\\b', '\\bsignage\\b', '\\blivery\\b',
  'packaging design', 'menu design', '\\btrade (show|stand)s?\\b',
  'exhibition stand'].join('|'), 'i');
const STUDIES = 'skills/taste/library/';

export const ALLOWED = JSON.parse(fs.readFileSync(
  new URL('./removed-items-allowed.json', import.meta.url), 'utf8'));

export const lineCounts = (text) => text.split('\n')
  .filter((line) => WORDS.test(line)).length;

export function packCounts(root = ROOT) {
  const counts = {};
  const files = execFileSync('git', ['ls-files', '-z', 'skills'],
    { cwd: root, maxBuffer: 1 << 27 }).toString().split('\0');
  for (const f of files) {
    const at = path.join(root, f);
    if (!f || f.endsWith('sources.md') || !fs.existsSync(at)) continue;
    const n = lineCounts(fs.readFileSync(at, 'utf8'));
    const key = f.startsWith(STUDIES) ? STUDIES : f;
    if (n) counts[key] = (counts[key] ?? 0) + n;
  }
  return counts;
}

export function problems(counts, { rows, reasons }) {
  const keys = [...new Set([...Object.keys(counts), ...Object.keys(rows)])];
  return keys.flatMap((k) => {
    const have = counts[k] ?? 0;
    const [want, why] = rows[k] ?? [0];
    if (rows[k] && !reasons[why]) return [`${k}: no reason ${why}`];
    return have === want ? [] : [`${k}: ${have} lines, ${want} allowed`];
  });
}
