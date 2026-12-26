// Writes docs/ledger/rules-in-force.md from LEDGER.md; --check writes
// nothing and exits 1 when the file is stale.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { digestFiles } from './lib/ledger-digest.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

for (const d of digestFiles(ROOT)) {
  const at = path.join(ROOT, d.file);
  const now = fs.existsSync(at) ? fs.readFileSync(at, 'utf8') : '';
  if (now === d.text) continue;
  if (process.argv.includes('--check')) {
    console.error(`stale: ${d.file}`);
    process.exitCode = 1;
  } else fs.writeFileSync(at, d.text);
}
