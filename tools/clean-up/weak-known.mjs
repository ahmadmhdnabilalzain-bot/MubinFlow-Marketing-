// Takes the entries of removed test cases out of the filed weak tests.
// It only ever takes away: a new weak test still fails its own check.
import fs from 'node:fs';
import { KNOWN, compare, findings } from '../weak-tests.mjs';

const known = JSON.parse(fs.readFileSync(KNOWN, 'utf8'));
const stale = new Set(compare(findings(), known).gone);
for (const [file, ids] of Object.entries(known)) {
  const left = ids.filter((id) => !stale.has(`${file} ${id}`));
  if (left.length) known[file] = left;
  else delete known[file];
}
fs.writeFileSync(KNOWN, `${JSON.stringify(known, null, 1)}\n`);
