// The council's three seats, all on Sonnet (this worker runs no Opus,
// LEDGER 4ge): the same agents, packs, metering and limits as
// packages/runner/src/council-members.ts, with the creative director's
// model set to Sonnet.
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { register } from 'tsx/esm/api';

register();
const root = path.resolve(import.meta.dirname, '..', '..', '..');
const { marketingClaudeCouncilMember } = await import(
  '../../../packages/runner/src/council-member.ts');
const { marketingMeteredSeat } = await import(
  '../../../packages/runner/src/floor-seats.ts');
const { marketingTestClock } = await import(
  '../../../packages/marketing/src/marketing/index.ts');
const MODEL = 'claude-sonnet-5-5';
const dir = path.join(root, 'lab/w-site-mubinflow/redo/council');

export function councilMembers(job) {
  fs.mkdirSync(path.join(dir, 'agent-events'), { recursive: true });
  const seat = (id, agent) => marketingMeteredSeat(
    marketingClaudeCouncilMember({ id, agent, model: MODEL, root,
      client: 'mubinflow-council', clock: marketingTestClock().port,
      ids: () => randomUUID(), maxTurns: 20, maxCostUsd: 0.35,
      maxSeconds: 150, perPhaseLimits: true }),
    { job, step: 'council', role: agent, estimateUsd: 0.35 });
  return [seat('claude-sonnet-creative-director', 'creative-director'),
    seat('claude-sonnet', 'marketing-strategist'),
    seat('claude-sonnet-web', 'web-developer')];
}
