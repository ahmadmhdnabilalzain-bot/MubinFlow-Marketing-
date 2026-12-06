// A patches file lists what a pack's example still lacks; once the
// packs are done every one of them must be empty.
import fs from 'node:fs';
import path from 'node:path';

export const FIXTURES = 'packages/contract/tests/fixtures/marketing';

/** Fails for every patches file that still holds a record. */
export function checkPatches(root) {
  const dir = path.join(root, FIXTURES);
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const f of fs.readdirSync(dir).filter((n) =>
    n.endsWith('.patches.json'))) {
    let list;
    try {
      list = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    } catch (err) {
      out.push(`${FIXTURES}/${f}: ${err.message}`);
      continue;
    }
    const n = Array.isArray(list) ? list.length : 1;
    if (n > 0) out.push(`${FIXTURES}/${f}: holds ${n} record(s)`);
  }
  return out;
}
