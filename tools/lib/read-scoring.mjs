// The paid reading step inside a scoring run (W-RECALL): the seat that
// asks for each service, the job the calls are metered under, and what
// the run did.
import os from 'node:os';
import path from 'node:path';
import { readerStats } from './search-reader.mjs';
import { withUsage } from './usage.mjs';

export const JOB = 'INT-knowledge-search';
const SEATS = { 'logo-and-identity': 'logo-designer',
  website: 'web-developer', 'social-content': 'copywriter',
  'social-campaigns': 'account-manager', 'seo-geo': 'seo-specialist',
  'ugc-photo-video': 'account-manager' };

export const readerOptions = () => {
  const root = process.env.MF_JOBS_ROOT
    ?? path.join(os.tmpdir(), 'knowledge-search-jobs');
  return { reader: (q) => ({ seat: SEATS[q.service], service: q.service }),
    around: (f) => withUsage({ job: JOB, root }, f) };
};

export function readerSummary(ms) {
  const n = readerStats();
  const sorted = [...ms].sort((a, b) => a - b);
  const at = (p) => (sorted[Math.floor(sorted.length * p)] / 1000)
    .toFixed(1);
  return `reader: ${n.used} read, ${n.none} "none fits", ${n.fallbacks} `
    + `fell back, ${n.noWords} without wordings; seconds a search: median `
    + `${at(0.5)}, p95 ${at(0.95)}`;
}
