// The scan behind the 4me bypass test: repository files that hold
// Arabic letters, outside tests, fixtures and skills.
import fs from 'node:fs';
import path from 'node:path';

export const LETTERS = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFC]/;
export const ROOTS = ['packages', 'apps/web/src', 'tools', 'org'];
const EXT = /\.(ts|tsx|mjs|js|json|py|html|css)$/;
const SKIP_DIR = new RegExp('(^|/)(node_modules|\\.next|dist|tests?|'
  + 'fixtures?|skills|lab|jobs)$');
const SKIP_FILE = /\.(test|spec)\.|\.d\.ts$/;

/** Repository-relative files under `root` that hold Arabic letters. */
export function arabicFiles(root, roots = ROOTS) {
  const out = [];
  const walk = (rel) => {
    const abs = path.join(root, rel);
    if (!fs.existsSync(abs)) return;
    for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
      const r = `${rel}/${e.name}`;
      if (e.isDirectory()) { if (!SKIP_DIR.test(r)) walk(r); continue; }
      if (!EXT.test(e.name) || SKIP_FILE.test(e.name)) continue;
      if (LETTERS.test(fs.readFileSync(path.join(root, r), 'utf8'))) {
        out.push(r);
      }
    }
  };
  roots.forEach(walk);
  return out.sort();
}
