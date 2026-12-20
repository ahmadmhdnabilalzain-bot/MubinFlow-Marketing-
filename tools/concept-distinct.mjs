// The distinctness gate on a stored website-concept document (LEDGER
// 4rf), as `make` applies it. Free: fields only, no model call.
//   node tools/concept-distinct.mjs --doc docs/website-concept.json
// The blind pairwise judge (a metered Sonnet seat) runs inside `make`,
// never here.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { distinctProblems } from './lib/concept-distinct.mjs';
import { earlierOf } from './lib/concept-more.mjs';

export function faultsOf(doc) {
  const body = doc.body ?? doc;
  const five = (body.landingConcepts ?? []).filter((c) =>
    c.status === 'approved');
  return { five, faults: distinctProblems(five, earlierOf(body)) };
}

export async function main(argv) {
  const a = {};
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith('--')) continue;
    const k = argv[i].slice(2);
    a[k] = argv[i + 1]?.startsWith('--') || argv[i + 1] === undefined
      ? true : argv[++i];
  }
  if (!a.doc) throw new Error('--doc <website-concept.json> is required');
  const { five, faults } = faultsOf(JSON.parse(fs.readFileSync(a.doc,
    'utf8')));
  console.log(`distinctness of ${five.length} approved concepts: ${
    faults.length === 0 ? 'PASS' : `FAIL (${faults.length})`}`);
  for (const f of faults) console.log(`- ${f}`);
  if (faults.length > 0) process.exitCode = 3;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
