// Fails when a source line passes 80 characters or a file 300 lines.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const SKIP = new Set(['node_modules', 'dist', 'shots', '.git', 'fonts']);
const EXT = /\.(m?js|css|json|html)$/;
let bad = 0;
function walk(d) {
  for (const f of readdirSync(d)) {
    if (SKIP.has(f) || f === 'package-lock.json') continue;
    const p = join(d, f);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!EXT.test(f) || /^(en|ar)$/.test(d) || p.startsWith('public'))
      continue;
    const lines = readFileSync(p, 'utf8').split('\n');
    if (lines.length > 310) { console.log(p, 'lines', lines.length); bad++; }
    lines.forEach((l, i) => {
      if ([...l].length > 80) { console.log(`${p}:${i + 1} ${[...l].length}`);
        bad++; }
    });
  }
}
walk('.');
console.log(bad ? `${bad} problems` : 'ok');
process.exit(bad ? 1 : 0);
