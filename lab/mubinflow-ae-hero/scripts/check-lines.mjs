// Fails when a source line passes 80 characters or a file passes 300 lines.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOTS = ['src', 'scripts', 'package.json', 'vite.config.js',
  'NOTES.md'];
let bad = 0;
function walk(p) {
  if (statSync(p).isDirectory()) {
    readdirSync(p).forEach((f) => walk(join(p, f)));
    return;
  }
  if (!/\.(js|mjs|css|json|md)$/.test(p)) return;
  const lines = readFileSync(p, 'utf8').split('\n');
  lines.forEach((l, i) => {
    const n = [...l].length;
    if (n > 80) { bad += 1; console.log(`${p}:${i + 1} ${n}`); }
  });
  if (lines.length > 300) {
    bad += 1;
    console.log(`${p}: ${lines.length} lines`);
  }
}
ROOTS.forEach((r) => { try { walk(r); } catch { /* absent */ } });
console.log(bad ? `${bad} problems` : 'all lines within 80 characters');
process.exit(bad ? 1 : 0);
