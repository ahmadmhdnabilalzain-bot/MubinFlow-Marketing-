// The social order on a real host (LEDGER 4rr, 4sk, 4sg): the job's
// ports over the host's own records, with the copywriter and the
// creative director on the runner through the knowledge door, pictures
// by Nano Banana 3 on fal, the approvals matrix and the durable zip.
// The host-prod runner loads this when MARKETING_SOCIAL_MODEL is set
// and hands the ports to `RunnerWiring.social`. Run under tsx.
import path from 'node:path';
import { socialSeams } from './social-order-seams.mjs';

const root = path.resolve(import.meta.dirname, '../..');

/** The job's ports. `agents` (a test's own writer and seats, at the
 * seat boundary) replaces the model's; nothing else changes.
 * `records` is the host's (the database in production, files in a
 * trial); `base` holds the pieces' pictures;
 * `jobsRoot` holds the metered job folders and the signed briefs. */
export async function socialOrderWiring({ records, model, base, jobsRoot,
  platform = 'instagram', agents: given }) {
  const runner = path.join(root, 'packages/runner/src/index.ts');
  const store = path.join(root,
    'packages/worker-service/src/social-order-store.ts');
  const { sdkSession, doorSession, runnerSocialAgents } = await import(
    runner);
  const { recordsPorts } = await import(store);
  const agents = given ?? runnerSocialAgents({ root,
    session: doorSession(sdkSession(), { model, estimateUsd: 0.12 }),
    model, limits: { maxTurns: 12, maxSeconds: 240,
      maxCostMicros: 400_000 } });
  const briefOf = async (c, o) => {
    const f = await records.get('social-facts', `${c}/${o}`);
    if (!f?.brief) throw new Error(`order ${o}: no confirmed brief`);
    return { business: f.brief.business, sector: f.brief.sector,
      goals: f.brief.goals, tone: f.brief.tone };
  };
  const seams = socialSeams({ agents, briefOf, base, platform, jobsRoot,
    job: (o) => `INT-social-${String(o).toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')}` });
  return { ports: recordsPorts(records, seams), agents };
}
