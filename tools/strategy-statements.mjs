// Runs the strategy statements step (tools/lib/strategy-statements.mjs).
//   node --import tsx tools/strategy-statements.mjs --brief b.md
//     --facts f.md --out dir [--old-copy a,b] [--run-dir dir]
// The seat is the strategist agent on Sonnet through the runner.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { strategyStatements } from './lib/strategy-statements.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function seat(dir) {
  const { marketingClaudeCouncilMember } = await import(
    '../packages/runner/src/council-member.ts');
  const { marketingTestClock } = await import(
    '../packages/marketing/src/marketing/index.ts');
  const { randomUUID } = await import('node:crypto');
  return marketingClaudeCouncilMember({ id: 'strategist',
    agent: 'marketing-strategist', model: 'claude-sonnet-5-5', root,
    client: 'mubinflow-strategy', clock: marketingTestClock().port,
    ids: () => randomUUID(), maxTurns: 40, maxCostUsd: 3, maxSeconds: 600,
    ...(dir ? { onEvent: (m, e) => import('node:fs').then((fs) =>
      fs.appendFileSync(path.join(dir, `${m}.jsonl`),
        `${JSON.stringify(e.kind === 'start' ? { ...e, system: '[agent]' }
          : e)}\n`)) } : {}) });
}

async function main(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i += 2) o[argv[i].slice(2)] = argv[i + 1];
  if (!o.brief || !o.facts || !o.out) throw new Error('--brief, --facts '
    + 'and --out are needed');
  const gates = await import('../packages/marketing/src/marketing/index.ts');
  const fs = await import('node:fs');
  fs.mkdirSync(o.out, { recursive: true });
  const r = await strategyStatements({ brief: o.brief, facts: o.facts,
    out: o.out, oldCopy: o['old-copy'] }, await seat(o.out), gates);
  console.log(r.ok ? `FILED ${r.file} (USD ${r.record.costUsd.toFixed(2)})`
    : `REFUSED after ${r.record.attempts.length} tries: ${
      r.record.attempts.at(-1).problems.join('; ')}`);
  process.exitCode = r.ok ? 0 : 1;
}
main(process.argv.slice(2)).catch((e) => {
  console.error(String(e?.stack ?? e));
  process.exitCode = 1;
});
