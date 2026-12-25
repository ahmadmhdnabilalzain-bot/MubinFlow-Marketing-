// The distinctness gate on a stored website-concept document (LEDGER
// 4rf), as `make` applies it. Free: fields only, no model call.
//   node tools/concept-distinct.mjs --doc docs/website-concept.json
// --judge --paid --job <id> --out <file> also runs the blind pairwise
// judge (a metered Sonnet seat, ten calls) and files its record; without
// --paid, --judge is refused and nothing is spent.
import 'tsx';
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

async function judge(a, five, faults) {
  if (!a.paid) throw new Error('--judge spends money (ten Sonnet calls): '
    + 'add --paid to run it');
  for (const k of ['job', 'out']) {
    if (typeof a[k] !== 'string') throw new Error(`--${k} is required`);
  }
  if (faults.length > 0) return console.log('judge not run: the fields '
    + 'above are refused first');
  const { paidJudge } = await import('./lib/concept-distinct-paid.mjs');
  const rec = await paidJudge(five, a.job, a.out);
  console.log(`judge: ${rec.pairs.length} pairs, cost USD ${rec.costUsd}`);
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
  if (a.judge) await judge(a, five, faults);
  if (faults.length > 0) process.exitCode = 3;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
