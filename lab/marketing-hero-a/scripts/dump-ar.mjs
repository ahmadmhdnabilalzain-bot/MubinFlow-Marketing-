// Writes every Arabic string to a file, for the Arabic gate scripts.
import { writeFileSync } from 'node:fs';
import { copy } from '../src/content.mjs';
const out = [];
const walk = (o) => {
  if (typeof o === 'string') out.push(o);
  else if (o && typeof o === 'object') Object.values(o).forEach(walk);
};
walk({ ...copy.ar, lang: '', dir: '', other: '', otherLabel: '' });
writeFileSync(process.argv[2], out.filter((s) => /[؀-ۿ]/.test(s)).join('\n'));
