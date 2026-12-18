// The text of a file a record names (a review, a bench): read where the
// order lives (the working folder), else in the repository. Null when
// there is none. One reader for every gate that opens such a file.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');

export const readText = (f) => {
  for (const base of [process.cwd(), root]) {
    const p = path.resolve(base, f);
    if (fs.existsSync(p)) return fs.readFileSync(p, 'utf8');
  }
  return null;
};
