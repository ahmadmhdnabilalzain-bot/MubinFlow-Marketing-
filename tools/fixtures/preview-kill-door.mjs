// The picture door of a `door-` story: the real one, over a fal that lives
// in fal.log, so a submit outlives the run that dies.
import fs from 'node:fs';
import path from 'node:path';
import { fakeFal } from '../lib/paid-kill-fal.mjs';
import { makeImage } from '../lib/preview-image.mjs';
import { onRecord } from '../lib/prompt-write.mjs';
import { jobDir, withUsage, writeCap } from '../lib/usage.mjs';

// a step outside the site's opening gates, which this kit does not stage
const STEP = 'social-picture-make';

export function doorOf(dir) {
  const http = fakeFal(path.join(dir, 'fal.log'));
  globalThis.fetch = async (url, o = {}) => {
    const got = await http({ url: String(url), method: o.method ?? 'GET' });
    return new Response(got.body, got);
  };
  process.env.MARKETING_PAID_JOBS = path.join(dir, 'paid-jobs');
  // the job the run's command names, which the door files rows under
  const root = path.join(dir, 'jobs');
  return (a) => {
    // the line a writer's real call leaves, which a render names (4tz)
    const job = jobDir(root, 'INT-test');
    fs.mkdirSync(job, { recursive: true });
    writeCap(job, 3);
    for (const callId of [a.planId, 'stand-in-write', 'stand-in-review']) {
      fs.appendFileSync(path.join(job, 'usage.jsonl'), `${JSON.stringify({
        outcome: 'ok', delivered: true, step: STEP,
        pool: { segments: [{ id: 'x' }] }, callId })}\n`);
    }
    return withUsage({ job: 'INT-test', step: STEP, root,
      service: 'social', role: 'generation-specialist' },
    // a card's written record is filed from its folder, as the command
    // does; a concept's is filed as it is written
    () => (fs.existsSync(path.join(dir, 'out'))
      ? onRecord(path.join(dir, 'out'), makeImage) : makeImage)(a));
  };
}
