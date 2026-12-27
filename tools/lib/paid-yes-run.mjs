// The manager's yes on every held row of a run's folder, by the real door:
// `node --import tsx paid-yes-run.mjs <root>`.
import fs from 'node:fs';
import path from 'node:path';

const work = path.join(process.argv[2], 'work');
Object.assign(process.env, { MF_JOBS_ROOT: path.join(work, 'jobs'),
  MARKETING_PAID_JOBS: path.join(work, 'paid-jobs') });
const { releaseRow } = await import('./talk-release.mjs');
for (const f of fs.readdirSync(work, { recursive: true })) {
  if (!/(held|order)\.json$/.test(f)) continue;
  const file = path.join(work, f);
  const x = JSON.parse(fs.readFileSync(file, 'utf8'));
  const held = (Array.isArray(x) ? x : x.approvals ?? [])
    .filter((r) => r.kind === 'held');
  for (const r of held) {
    await releaseRow(path.join(path.dirname(file), 'order.json'), r.order,
      { matter: r.matter, words: 'Send it again.',
        by: 'account-manager' });
  }
}
process.exit(0);
