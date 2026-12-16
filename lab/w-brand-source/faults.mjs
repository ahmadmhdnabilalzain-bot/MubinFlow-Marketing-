// Planted faults for the brand source (LEDGER 4lu, 4lc): each breaks one
// rule in the code, the test must fail; the file is then restored and
// the test must pass. Run: node lab/w-brand-source/faults.mjs
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
const NODE = ['node', '--test', 'tools/brand-source.test.mjs'];
const ENGINE = ['npx', 'vitest', 'run',
  'tests/marketing/gates-brand-source.test.ts'];
const CONTRACT = ['npx', 'vitest', 'run',
  'tests/marketing-brand-source.test.ts'];
const FAULTS = [
  ['tools/lib/brand-source.mjs', "if (row?.needsBrandSource !== true) "
    + 'return [];', 'return [];\n  if (true) return [];', NODE, '.',
  'a step needs no brand source'],
  ['tools/lib/brand-source.mjs', 'kept.colours.filter((x) => !have.has(x))'
    + ')', '[])', NODE, '.', 'a concept may drop a brand colour'],
  ['tools/lib/brand-source.mjs', 'if (c.logo !== kept.logo) {',
    'if (false) {', NODE, '.', 'a concept may replace the logo'],
  ['tools/lib/brand-source.mjs', "if (b?.logo !== kept.logo) {",
    'if (false) {', NODE, '.', 'a design may replace the logo'],
  ['tools/lib/brand-source.mjs', "if (rec?.approvedBy?.role !== 'client')",
    'if (false)', NODE, '.', 'a logo the client has not approved passes'],
  ['org/lifecycle/production.json', '"needsBrandSource": true,', '',
    NODE, '.', 'the lifecycle drops the brand source gate'],
  ['packages/engine/src/marketing/gates-brand.ts',
    'if (row.needsBrandSource !== true) return null;',
    'return null;', ENGINE, 'packages/engine',
    'the engine starts a concept with no brand source'],
  ['packages/engine/src/marketing/gates.ts',
    'const here = (n: MarketingNeed) => n.linked === true\n    || '
    + 'inScope(n.artifact);', 'const here = (n: MarketingNeed) => '
    + 'inScope(n.artifact);', ENGINE, 'packages/engine',
  'the logo job is dropped by the order\'s scope'],
  ['packages/contract/src/marketing-brand-source.ts',
    'if (!have.has(h)) {\n      out.push(`concept', 'if (false) {\n'
    + '      out.push(`concept', CONTRACT, 'packages/contract',
    'a contract concept may drop a brand colour'],
];
const run = (cmd, cwd) => spawnSync(cmd[0], cmd.slice(1), { cwd:
  path.join(root, cwd), encoding: 'utf8' }).status;
for (const [f, from, to, cmd, cwd, what] of FAULTS) {
  const p = path.join(root, f);
  const good = fs.readFileSync(p, 'utf8');
  if (!good.includes(from)) throw new Error(`${f}: fault text not found`);
  fs.writeFileSync(p, good.replace(from, to));
  const broken = run(cmd, cwd);
  fs.writeFileSync(p, good);
  const fixed = run(cmd, cwd);
  console.log(`${broken !== 0 && fixed === 0 ? 'OK ' : 'BAD'} ${what}: `
    + `planted -> exit ${broken}, restored -> exit ${fixed}`);
}
