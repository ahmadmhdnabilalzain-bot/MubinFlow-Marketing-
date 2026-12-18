// Judges every family of one round with the real floor tool and prints
// the table. Spend is in jobs/internal/INT-w-ui-floor/usage.jsonl.
//   node lab/w-ui-floor/judge-round.mjs <round> <runs> [family ...]
// With TABLE_ONLY=1 nothing is judged: each family's median is made
// again from its saved runs (<family>.json.run<i>.json) and printed.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const [round, runs = '1', ...only] = process.argv.slice(2);
const tableOnly = process.env.TABLE_ONLY === '1';
const { register } = await import('tsx/esm/api');
register();
const { medianVerdict } = await import(pathToFileURL(path.join(root,
  'tools/lib/floor-median.mjs')).href);
const c = await import(pathToFileURL(path.join(root,
  'packages/contract/src/index.ts')).href);
const all = ['actions-inputs', 'navigation', 'cards-lists', 'proof',
  'overlays', 'data-display', 'pricing', 'hero'];
const out = path.join(here, 'judged', round);
fs.mkdirSync(out, { recursive: true });

function judge(fam, file) {
  const dir = path.join(here, 'ours', round, fam);
  const ours = fs.readdirSync(dir).filter((f) => f.endsWith('.png'))
    .sort().map((f) => path.join('lab/w-ui-floor/ours', round, fam, f));
  try {
    execFileSync('node', ['--import', 'tsx', 'tools/floor-all.mjs',
      '--kind', 'ui-component', '--job', 'INT-w-ui-floor', '--subject',
      `${fam}-${round}`, '--runs', runs, '--ours', ...ours, '--out',
      path.relative(root, file), '--seed', '11'], { cwd: root,
      env: { ...process.env, MF_JOBS_ROOT: path.join(here, 'jobs') },
      stdio: 'pipe', timeout: 3_000_000 });
  } catch (e) {
    // exit code 3 is a judged fail; the verdict is still written
    if (!fs.existsSync(file)) throw e;
  }
}

function remedian(fam, file) {
  const rs = fs.readdirSync(out).filter((f) => f.startsWith(
    `${fam}.json.run`) && f.endsWith('.json')).sort();
  const v = medianVerdict(rs.map((f) => JSON.parse(fs.readFileSync(
    path.join(out, f), 'utf8'))), c);
  fs.writeFileSync(file, JSON.stringify(v, null, 2) + '\n');
}

for (const fam of all) {
  if (only.length && !only.includes(fam)) continue;
  const file = path.join(out, `${fam}.json`);
  if (tableOnly) remedian(fam, file); else judge(fam, file);
  const v = JSON.parse(fs.readFileSync(file, 'utf8'));
  const best = (k) => Math.max(...v.references.map((r) => r.scores[k] ?? 0));
  const row = ['type', 'colour', 'layout', 'imagery', 'clarity']
    .map((k) => `${k} ${v.ours[k]}/${best(k)}`).join('  ');
  const nav = `nav ${v.ours.navigation ?? '-'}/${best('navigation')}`;
  const asp = Object.entries(v.aspects).map(([k, a]) => `${k} ${a.ours}/`
    + `${Math.max(...Object.values(a.refs).filter((x) => x !== null))}`)
    .join('  ');
  console.log(`${fam.padEnd(15)} ${row}  ${nav}  ${asp}  orig `
    + `${v.oursOriginality}/${Math.max(...v.references.map((r) =>
      r.originality ?? 0))}  USD ${v.costUsd.toFixed(2)}`);
}
