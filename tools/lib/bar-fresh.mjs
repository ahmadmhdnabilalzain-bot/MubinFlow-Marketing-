// The fresh baseline of the blind bar test (LEDGER 4qn): what a fresh
// chat makes from the same site and brief. One call, a deliberately
// plain system prompt, and a task holding only what a person would
// paste: the site's address and read text, the client's own words about
// their ambition, and the ask. No pack, no rule, no repository text.
import fs from 'node:fs';
import { keptAsk } from './bar-keep.mjs';

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ['judge:page-layout'];

export const FRESH_SYSTEM = 'You are a world-class creative director at '
  + 'a top agency.';

/** Cap on the task, in characters: a paste, not a knowledge base. */
export const FRESH_TASK_CAP = 24000;

/** The seat's model from org/runtime.json (generation-specialist). */
export function freshModel(root = new URL('../../', import.meta.url)) {
  const rt = JSON.parse(fs.readFileSync(new URL('org/runtime.json', root),
    'utf8'));
  const m = rt.models?.['generation-specialist'];
  if (!m) throw new Error('org/runtime.json has no generation-specialist');
  return m;
}

/** The task as a person would paste it into a fresh chat. */
export function freshTask({ siteUrl, siteText, vision, count = 5 }) {
  if (!siteUrl) throw new Error('the fresh task needs the site address');
  if (!vision) throw new Error('the fresh task needs the client vision');
  const task = [
    `My website is ${siteUrl}`,
    '',
    'This is what is on the site now:',
    String(siteText ?? '').trim() || '(nothing could be read)',
    '',
    'In my own words, my ambition:',
    String(vision).trim(),
    '',
    `Come up with ${count} landing-page concepts for my website. I need `
      + 'something really advanced. For each concept give: the headline, '
      + 'the lead line, the buttons, a proof line, and the hero visual '
      + 'idea.',
  ].join('\n');
  if (task.length > FRESH_TASK_CAP) {
    throw new Error(`the fresh task is ${task.length} characters, over `
      + `the ${FRESH_TASK_CAP} cap: it must stay a paste, not a pack`);
  }
  return task;
}

/** Makes the fresh set: { text, costUsd, model, task, system }.
 * `d.ask` replaces the call (tests); `d.ensure` the hold check. */
export async function freshConcepts(input, d = {}) {
  const { assertJudgingOpen } = await import('./judging-hold.mjs');
  assertJudgingOpen('the fresh baseline of the bar test');
  const model = input.model ?? freshModel();
  const task = freshTask(input);
  const ask = d.ask ?? (async (q) => {
    const { claudeAsk } = await import('./claude-ask.mjs');
    return claudeAsk(q);
  });
  const { withUsage } = await import('./usage.mjs');
  const kept = keptAsk(input.keep, (q) => withUsage({ actions: ACTIONS,
    job: input.job, step: 'bar-fresh',
    service: input.service,
    role: 'generation-specialist' }, () => ask(q)),
  (got) => !!String(got.text ?? '').trim());
  const r = await kept({ work: 'bench', model, system: FRESH_SYSTEM, task });
  return { text: r.text, costUsd: r.costUsd ?? 0, model: r.model ?? model,
    task, system: FRESH_SYSTEM };
}
