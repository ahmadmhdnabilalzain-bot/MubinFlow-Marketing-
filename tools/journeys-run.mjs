#!/usr/bin/env node
// The live run of LEDGER 4sy and 4kg: runs the journey tests, the gap
// tool and the suites of the rows marked proven, and files the whole
// output at docs/verification/w-z-journeys.txt.
//   node tools/journeys-run.mjs
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gapLine } from './lib/device-profiles.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const OUT = path.join(root, 'docs/verification/w-z-journeys.txt');
const vt = (dir, ...files) => ({ cwd: dir,
  cmd: ['npx', 'vitest', 'run', ...files] });
const STEPS = [
  { title: 'the gap list: counts per journey', cwd: '.',
    cmd: ['node', 'tools/workflow-gaps.mjs'] },
  { title: 'journeys, English and Arabic (a journey that cannot go on '
    + 'fails with its first missing step named)', cwd: '.',
  cmd: ['npx', 'vitest', 'run', '-c', 'vitest.journeys.config.ts',
    '--reporter', 'verbose'] },
  { title: 'worker-service: social, search, website, silence, support',
    ...vt('packages/worker-service', 'tests/social-order.test.ts',
      'tests/search-order.test.ts', 'tests/search-set.test.ts',
      'tests/website-order.test.ts', 'tests/silence.test.ts',
      'tests/support-answer.test.ts') },
  { title: 'signup: sign-up, brief gate, signed payment',
    ...vt('packages/signup', 'tests/parts.test.ts',
      'tests/pay-first.test.ts') },
  { title: 'host-prod: the paid start unit and the payment record',
    ...vt('packages/host-prod', 'tests/order-start.test.ts',
      'tests/runner-orders.test.ts') },
  { title: 'site-deploy: reminders, close, the 7-day question',
    ...vt('packages/site-deploy', 'tests/order-rules.test.ts',
      'tests/order-rules-all.test.ts') },
  { title: 'host-prod: the order watches of every service',
    ...vt('packages/host-prod', 'tests/order-watch.test.ts') },
  { title: 'engine: revisions and silence',
    ...vt('packages/engine', 'tests/marketing/revisions.test.ts',
      'tests/marketing/silence.test.ts') },
  { title: 'marketing: zip guides, support, intake chat',
    ...vt('packages/marketing',
      'tests/marketing/zip-guide-scenario.test.ts',
      'tests/marketing/support-answer.test.ts',
      'tests/marketing/support-entry.test.ts',
      'tests/marketing/services/intake-chat-scenario.test.ts') },
  { title: 'business-kit and piece-post', ...vt('packages/business-kit',
    'tests/kit.test.ts') },
  { title: 'piece-post', ...vt('packages/piece-post', 'tests/post.test.ts') },
  { title: 'web app: support, dashboard, content zip, service chats',
    ...vt('apps/web', 'tests/support-page.test.tsx',
      'tests/support-file.test.ts', 'tests/owner-readonly.test.ts',
      'tests/owner-export.test.ts', 'tests/owner-access.test.ts',
      'tests/content-zip.test.ts', 'tests/service-chats.test.ts',
      'tests/service-flow.test.ts') },
  { title: 'flow tools: pick lock, approvals, steps, rounds', cwd: '.',
    cmd: ['node', '--import', 'tsx', '--test', 'tools/pick-lock.test.mjs',
      'tools/approval-run.test.mjs', 'tools/website-steps.test.mjs',
      'tools/site-rounds.test.mjs'] },
  { title: 'mubinflow.ae', cwd: '.',
    cmd: ['node', '--test', 'site-v2/tests/site.test.mjs'] },
  { title: 'the gap tool and the done gate', cwd: '.',
    cmd: ['node', '--import', 'tsx', '--test', 'tools/workflow-gaps.test.mjs',
      'tools/done-gate.test.mjs'] },
  { title: 'line length', cwd: '.', cmd: ['node', 'tools/check-lines.mjs'] },
];

const out = [`# W-Z journeys: live run of ${new Date().toISOString()}`,
  '# (LEDGER 4sy, 4kg). Each block: the command, its exit code, its output.',
  '# Stand-ins: the payment provider\'s HTTP, the mail port, the model\'s',
  '# answers. The journeys that fail do so by design, at their first',
  '# missing step.', `# ${gapLine()}`, ''];
const tally = [];
for (const s of STEPS) {
  const r = spawnSync(s.cmd[0], s.cmd.slice(1), { cwd: path.join(root,
    s.cwd), encoding: 'utf8', maxBuffer: 64 * 1024 * 1024,
  env: { ...process.env, FORCE_COLOR: '0', NO_COLOR: '1' } });
  const text = `${r.stdout ?? ''}${r.stderr ?? ''}`
    .split('\n').filter((l) => !/node_modules/.test(l)).join('\n');
  out.push(`## ${s.title}`, `$ (cd ${s.cwd} && ${s.cmd.join(' ')})`,
    `exit ${r.status}`, text.trimEnd(), '');
  tally.push(`${String(r.status).padStart(3)}  ${s.title}`);
}
out.push('## Summary of exits', ...tally, '');
fs.writeFileSync(OUT, out.join('\n'));
console.log(tally.join('\n'));
