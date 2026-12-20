// The one Claude call of the profile study (LEDGER 4um, 4ox): still
// pictures and text, never frames. Through claudeAsk, so the gateway,
// the door and spawnClaude apply; no cap stops it (4ui).
import fs from 'node:fs';
import path from 'node:path';
import { claudeAsk } from './claude-ask.mjs';
import { withUsage } from './usage.mjs';

export const JOB = 'INT-social-study';
export const SERVICE = 'social-content';

/** One Claude call on still pictures and text: { text, costUsd }. */
export function askClaude({ task, stills = [], system = '', root,
  model = 'claude-sonnet-5-5' }) {
  const files = stills.map((f) => ({ name: path.basename(f),
    bytes: new Uint8Array(fs.readFileSync(f)) }));
  return withUsage({ job: JOB, step: 'social-study',
    role: 'marketing-analyst', service: SERVICE,
    ...(root ? { root } : {}) }, () => claudeAsk({
    model, system, task, files }));
}

