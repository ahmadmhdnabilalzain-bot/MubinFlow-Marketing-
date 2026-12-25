// The blind bar test's command line (LEDGER 4qn).
//   node tools/bar-test.mjs dry --site <url> --vision <file>
// prints the fresh prompt and a judge prompt with dummy sets: no call.
import 'tsx';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { FRESH_SYSTEM, freshTask } from './lib/bar-fresh.mjs';
import { blindSets, judgeTask } from './lib/bar-judge.mjs';

export function parseArgs(argv) {
  const a = {};
  for (let i = 1; i < argv.length; i++) {
    if (!['--site', '--vision', '--text', '--seed'].includes(argv[i])) {
      throw new Error(`unknown argument ${argv[i]}`);
    }
    a[argv[i].slice(2)] = argv[++i];
  }
  if (argv[0] !== 'dry') throw new Error('usage: bar-test.mjs dry '
    + '--site <url> --vision <file> [--text <file>] [--seed n]');
  if (!a.site || !a.vision) throw new Error('--site and --vision needed');
  return a;
}

export function dry(a) {
  const vision = fs.readFileSync(a.vision, 'utf8');
  const siteText = a.text ? fs.readFileSync(a.text, 'utf8')
    : '(the site text is read at run time)';
  const out = [];
  out.push('=== FRESH: system ===', FRESH_SYSTEM, '=== FRESH: task ===',
    freshTask({ siteUrl: a.site, siteText, vision }));
  const dummy = (w) => [1, 2].map((n) => `Headline ${w}${n}\nLead line\n`
    + 'Buttons\nProof line\nHero visual idea');
  const { blind } = blindSets({ ours: dummy('o'), fresh: dummy('f'),
    leaders: dummy('l') }, a.seed === undefined ? 1 : Number(a.seed));
  out.push('=== JUDGE: task (dummy sets) ===',
    judgeTask({ blind, vision, siteUrl: a.site }));
  return out.join('\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try { console.log(dry(parseArgs(process.argv.slice(2)))); } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
