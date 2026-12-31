// Runs the strategy statements step (tools/lib/strategy-statements.mjs).
//   node --import tsx tools/strategy-statements.mjs --brief b.md
//     --facts f.md --out dir --service website [--old-copy a,b]
// The seat is the strategist agent on Sonnet through the runner, metered
// and through the door (LEDGER 4tz): it names its service with
// `--service` (the pool it opens first) and files its usage under
// `--job` (default INT-strategy-statements). With no service it is
// refused, never defaulted.
import { jobHome } from './lib/job-home.mjs';
import 'tsx';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { strategyStatements } from './lib/strategy-statements.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');

async function seat(dir, service, agent = 'marketing-strategist') {
  const { marketingClaudeCouncilMember } = await import(
    '../packages/runner/src/council-member.ts');
  const { marketingMeteredSeat } = await import(
    '../packages/runner/src/metered-seat.ts');
  const { marketingTestClock } = await import(
    '../packages/marketing/src/marketing/index.ts');
  const { randomUUID } = await import('node:crypto');
  const inner = marketingClaudeCouncilMember({ id: agent,
    agent, root,
    model: JSON.parse(fs.readFileSync(path.join(root, 'org/runtime.json'),
      'utf8')).models[agent],
    client: 'mubinflow-strategy', clock: marketingTestClock().port,
    ids: () => randomUUID(), maxTurns: 40, maxCostUsd: 3, maxSeconds: 600,
    service,
    ...(dir ? { onEvent: (m, e) => Promise.resolve().then(() =>
      fs.appendFileSync(path.join(dir, `${m}.jsonl`),
        `${JSON.stringify(e.kind === 'start' ? { ...e, system: '[agent]' }
          : e)}\n`)) } : {}) });
  return marketingMeteredSeat(inner, { job: jobOf(), step: 'statements',
    role: agent, service, estimateUsd: 3 });
}

const jobOf = () => process.env.MF_USAGE_JOB ?? 'INT-strategy-statements';

async function main(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i += 2) o[argv[i].slice(2)] = argv[i + 1];
  if (!o.brief || !o.facts || !o.out) throw new Error('--brief, --facts '
    + 'and --out are needed');
  if (!o.service) throw new Error('--service is needed: every call '
    + 'opens the pool of its service first (4tz)');
  if (o.job) process.env.MF_USAGE_JOB = o.job;
  process.env.MF_JOBS_ROOT ??= root;
  fs.mkdirSync(jobHome(process.env.MF_JOBS_ROOT, jobOf()),
    { recursive: true });
  const gates = await import('../packages/marketing/src/marketing/index.ts');
  fs.mkdirSync(o.out, { recursive: true });
  const r = await strategyStatements({ brief: o.brief, facts: o.facts,
    out: o.out, oldCopy: o['old-copy'] }, await seat(o.out, o.service), gates,
  await seat(o.out, o.service, 'creative-director'));
  console.log(r.ok ? `FILED ${r.file} (USD ${r.record.costUsd.toFixed(2)})`
    : `REFUSED after ${r.record.attempts.length} tries: ${
      r.record.attempts.at(-1).problems.join('; ')}`);
  process.exitCode = r.ok ? 0 : 1;
}
main(process.argv.slice(2)).catch((e) => {
  console.error(String(e?.stack ?? e));
  process.exitCode = 1;
});
