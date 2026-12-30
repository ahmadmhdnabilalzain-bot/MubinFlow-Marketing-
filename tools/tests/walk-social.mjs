// The walked social step: the order's writer writes its posts through the
// five-step loop, as the social agents do.
import 'tsx';
import path from 'node:path';
import { claudeAsk } from '../lib/claude-ask.mjs';
import { loopConfig } from '../lib/gen-loop-config.mjs';
import { loopWriter } from '../lib/social-loop.mjs';
import { withUsage } from '../lib/usage.mjs';
import { jobHome } from '../lib/job-home.mjs';

const POST = { kind: 'post', platform: 'instagram', day: '2026-12-28',
  picture: 'A quiet desk by a window.', hashtags: ['#UAE'],
  caption: { en: 'A calm start.' },
  design: { copy: { en: { headline: 'A calm start' } } } };

export default async function social({ root }) {
  const dir = jobHome(path.join(root, 'jobs'), 'INT-walk');
  const ask = (c) => withUsage({ job: 'INT-walk', step: `social-${c.step}`,
    role: 'copywriter', service: 'social-content' }, () => claudeAsk({ ...c,
    ...(c.channel ? {} : { work: c.work ?? 'social-post' }) }));
  const write = loopWriter(ask, { folder: { dir, job: 'INT-walk' },
    config: { ...loopConfig(),
      reviewHold: { held: false, rule: '4ts' } } });
  const posts = await write({ business: 'K', languages: ['en'] },
    ['2026-12-28'], 'instagram');
  if (posts.length !== 1) throw new Error('no post was written');
}

export const fix = () => ({ draft: JSON.stringify([POST]), answers: [] });
