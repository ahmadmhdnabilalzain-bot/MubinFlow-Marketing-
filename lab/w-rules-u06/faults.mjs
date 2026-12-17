// Plants one fault at a time in the real repository, runs the test that
// should catch it, restores, and runs it again (LEDGER 4mx, 4kg).
// Run from the repository root: node lab/w-rules-u06/faults.mjs
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const sh = (cmd, args, cwd = '.') => spawnSync(cmd, args, { cwd,
  encoding: 'utf8' });
const NODE = (f) => ['node', ['--test', f]];
const VITEST = ['npx', ['vitest', 'run', 'tests/live.test.ts']];
const P = 'docs/benchmarks/routes/';
const KIT = 'skills/business-kit-designer/';
const FAULTS = [
  ['4cz gap file gone', 'tools/rules-u06.test.mjs', { del:
    `${P}g04-ai-character.md` }],
  ['4cz README overstates', 'tools/rules-u06.test.mjs', { edit:
    [`${P}g09-english-voiceover.md`, 'Verdict: Route found',
      'Verdict: No route yet'] }],
  ['4cz no way to close a gap', 'tools/rules-u06.test.mjs', { edit:
    [`${P}g01-product-held-true.md`, 'What would close it', 'Note'] }],
  ['4di proof piece filed', 'tools/rules-u06.test.mjs', { add:
    ['docs/benchmarks/gate/pt01.md', 'proof'] }],
  ['4dd course pdf tracked', 'tools/rules-u06.test.mjs', { add:
    ['docs/course.pdf', 'x'] }],
  ['4dd long quotation', 'tools/rules-u06.test.mjs', { append:
    ['skills/copywriter/sources.md', '\n"one two three four five six '
      + 'seven eight nine ten eleven twelve thirteen fourteen fifteen '
      + 'sixteen"\n'] }],
  ['4dg tool unnamed', 'tools/rules-u06.test.mjs', { edit:
    ['packages/scene-kit/README.md', 'carson-katri/dream-textures',
      'dream textures'] }],
  ['4dm proven above base', 'tools/landed-g1.test.mjs', { edit:
    ['docs/assessment/higgsfield/scores-hs-r2.md',
      'Proven mastery: 4.0 of 10', 'Proven mastery: 9.5 of 10'] }],
  ['4dp verdict removed', 'tools/landed-g1.test.mjs', { edit:
    ['docs/benchmarks/repos/mfahsold-montage-ai.md',
      /^## Verdict.*$/m, '## Notes'] }],
  ['4dq mark removed', 'tools/landed-copywriter.test.mjs', { edit:
    ['docs/assessment/words/scores-copywriter.md', '**8.2**', '8.2'] }],
  ['4dr meeting kind renamed', 'tools/rules-u06.test.mjs', { edit:
    ['packages/contract/src/marketing-meeting.ts', '"retro"',
      '"party"'] }],
  ['4ed picture in library', 'tools/rules-u06.test.mjs', { add:
    [`${KIT}library/j3/card.png`, 'x'] }],
  ['4ee Envato readable', 'tools/rules-u06.test.mjs', { edit:
    [`${KIT}sources.md`, 'not readable by agents',
      'read by agents'] }],
  ['4eg new key caller', 'tools/rules-u06.test.mjs', { add:
    ['tools/ask-direct.mjs', 'fetch("https://api.anthropic.com/v1")'] }],
  ['4eg writer reads shared key', 'vitest', { edit:
    ['packages/package-plan/src/live.ts',
      'export const KEY_NAME = "MARKETING_CLAUDE_API_KEY"',
      'export const KEY_NAME = "ANTHROPIC_API_KEY"'] }],
  ['4eh subscription call', 'tools/rules-u06.test.mjs', { add:
    ['packages/x/src/a.ts', 'fetch("https://api.envato.com/v1")'] }],
  ['4ei accent colour', 'tools/rules-u06.test.mjs', { edit:
    ['apps/web/src/app/globals.css', '#0b6e63', '#ff0000'] }],
];

function run(test) {
  const r = test === 'vitest'
    ? sh(...VITEST, 'packages/package-plan') : sh(...NODE(test));
  return r.status === 0 ? 'pass' : 'FAIL';
}
function plant(f) {
  if (f.del) { const t = fs.readFileSync(f.del, 'utf8');
    fs.unlinkSync(f.del); return () => fs.writeFileSync(f.del, t); }
  if (f.add) { const [p, t] = f.add; fs.mkdirSync(p.replace(/\/[^/]*$/, ''),
    { recursive: true }); fs.writeFileSync(p, t); sh('git', ['add', '-N', p]);
    return () => { sh('git', ['rm', '-q', '-f', '--cached', p]);
      fs.unlinkSync(p); }; }
  const [p, a, b] = f.edit || f.append;
  const t = fs.readFileSync(p, 'utf8');
  fs.writeFileSync(p, f.edit ? t.replace(a, b) : t + a);
  return () => fs.writeFileSync(p, t);
}
const lines = [];
for (const [name, test, f] of FAULTS) {
  const undo = plant(f);
  const broken = run(test);
  undo();
  const fixed = run(test);
  lines.push(`${name.padEnd(30)} planted: ${broken}  removed: ${fixed}`);
  console.log(lines.at(-1));
}
fs.writeFileSync('lab/w-rules-u06/faults.txt', `${lines.join('\n')}\n`);
