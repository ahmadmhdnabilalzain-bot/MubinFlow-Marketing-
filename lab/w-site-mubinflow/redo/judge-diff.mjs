// 4rf: a blind judge scores how different the five of a set are from
// each other. Sets are shown as "Set X" and "Set Y" (order swapped
// in a second pass), English text, ideas cut to their first line.
import fs from 'node:fs';
import { claudeAsk } from '../../../tools/lib/claude-ask.mjs';
import { withUsage } from '../../../tools/lib/usage.mjs';

const items = JSON.parse(fs.readFileSync(new URL('items.json',
  import.meta.url), 'utf8'));
const show = (s) => s.map((c, i) => `${i + 1}. ${c.h} | ${c.sub} | ${
  c.idea}`).join('\n');
const out = [];
for (const [a, b] of [['ours', 'theirs'], ['theirs', 'ours']]) {
  const task = `Two sets of five homepage concepts for the same company.\n\n`
    + `SET X\n${show(items[a])}\n\nSET Y\n${show(items[b])}\n\n`
    + 'For each set, score 1-10 how different the five are from each '
    + 'other: different idea, story, page structure and visual world, '
    + 'not just layout, font or colour (10 = five totally different '
    + 'concepts, 1 = variations of one). Answer "X: n" and "Y: n" on '
    + 'two lines, then one sentence each on the closest pair.';
  const r = await withUsage({ job: 'INT-mubinflow-ae-site',
    step: 'bar-judge', role: 'creative-director', root: process.env.MF_JOBS_ROOT },
  () => claudeAsk({ model: 'claude-sonnet-5-5', task, system: 'You are an '
    + 'impartial judge of creative concepts.' }));
  out.push({ X: a, Y: b, text: r.text, costUsd: r.costUsd });
}
fs.writeFileSync(new URL('judge-diff.json', import.meta.url),
  JSON.stringify(out, null, 1));
for (const o of out) console.log(`X=${o.X} Y=${o.Y}\n${o.text}\n`);
