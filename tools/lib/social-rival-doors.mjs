// The doors of the rival study: the strategist's seat, metered under the
// order's job, and our own page reader, which keeps to robots.txt.
import { bookLookup, expectLookup } from './places-book.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { claudeAsk } from './claude-ask.mjs';
import { jobDir } from './social-pictures.mjs';
import { writeBrief } from './social-order-text.mjs';
import { withUsage } from './usage.mjs';

export function rivalDoors({ jobsRoot, job, order, brief, model, root }) {
  const list = JSON.parse(fs.readFileSync(path.join(root,
    'org/category-rivals.json'), 'utf8'));
  return { list, expect: expectLookup,
    book: (requests) => bookLookup({ job, order, step: 'social-rivals',
      role: 'marketing-strategist', requests }),
    ask: async ({ role, system, task }) => {
      fs.mkdirSync(jobDir(jobsRoot, job), { recursive: true });
      writeBrief(jobsRoot, order, brief,
        new Date().toISOString().slice(0, 10));
      return (await withUsage({ job, step: 'social-rivals', role, order,
        service: 'social-content', root: jobsRoot },
      () => claudeAsk({ model, system, task, study: true }))).text;
    },
    read: async (url) => {
      const web = await import(path.join(root,
        'packages/web-read/src/index.ts'));
      return web.read(url, { obeyRobots: true });
    } };
}
