// The Claude calls of the profile study (LEDGER 4um, 4ox): still
// pictures and text, never frames. Through claudeAsk, so the gateway,
// the door and spawnClaude apply; no cap stops it (4ui).
import fs from 'node:fs';
import path from 'node:path';
import { claudeAsk } from './claude-ask.mjs';
import { withUsage } from './usage.mjs';
import { modelOfAgent }
  from './agent-model.mjs';

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ['strategy'];

export const JOB = 'INT-social-study';
export const SERVICE = 'social-content';

/** One Claude call on still pictures and text: { text, costUsd }. */
export function askClaude({ task, stills = [], system = '', root,
  role = 'marketing-analyst', model = modelOfAgent(role), channel }) {
  const files = stills.map((f) => ({ name: path.basename(f),
    bytes: new Uint8Array(fs.readFileSync(f)) }));
  return withUsage({ actions: ACTIONS,
    job: JOB, step: 'social-study',
    role, service: SERVICE,
    ...(root ? { root } : {}) }, () => claudeAsk({
    ...(channel ? { channel } : { work: 'research-dossier' }),
    model, system, task, files }));
}

