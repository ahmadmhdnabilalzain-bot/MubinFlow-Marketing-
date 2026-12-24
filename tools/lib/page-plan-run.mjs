// One page planned: the creative director's seat sets the pictures, the
// copy seat writes the page beside them, the prompt writer's seat writes
// each prompt, and the real screens go through the screen-choice step.
// The seats are given in (`ask`, `write`, `choose`): nothing here pays.
import { setFaults } from './page-plan.mjs';

const json = (text, who) => {
  const found = /\{[\s\S]*\}/.exec(String(text));
  try { return JSON.parse(found[0]); } catch {
    throw new Error(`${who}: the answer is not one JSON object`);
  }
};

export const directorTask = ({ page, facts, screens }) => [
  `Plan the pictures of the page "${page}". The pages in your knowledge`,
  'say the order a product page answers its buyer in; keep that order,',
  'and give each stage the form its own idea calls for. The pictures carry',
  'the page; real app screens stand where the page proves a feature. No',
  'interface is generated or drawn. Invent no feature.',
  'Answer JSON only: {"items":[{"id":"short-name","place":"","question":"",',
  '"kind":"generated or real","layers":"flat or layers","layersWhy":"",',
  '"aspect":"4:3","proves":"(real only)","why":{"whom":"","change":"",',
  '"scene":"","whyThis":"","learnsFrom":""}}]}',
  'No picture at all needs "items":[] and a "reason".',
  '', `## Screens on file (choose by what they prove): ${screens
    .map((s) => s.id).join(', ')}`,
  '', '## The facts', facts,
].join('\n');

export const copyTask = ({ page, facts, set }) => [
  `Write the whole page "${page}" in English beside this picture plan:`,
  'first screen, sections in the plan\'s order, proof, common questions,',
  'buttons, the form with its errors and sent state, and alt text for',
  'every picture. A fact that is missing stays a marked blank [CLIENT].',
  'Answer JSON only: {"english":"<the page in markdown>",',
  '"alt":{"<picture id>":"<alt text>"}}',
  '', '## The picture plan', JSON.stringify(set.items),
  '', '## The facts', facts,
].join('\n');

export const promptBrief = (item, page) => [
  `Picture "${item.id}" of the page "${page}", ${item.place}.`,
  `Buyer's question: ${item.question}. Aspect ${item.aspect}.`,
  `Who it is for: ${item.why.whom}. What it must change: ${
    item.why.change}.`,
  `The scene: ${item.why.scene}. Why this one: ${item.why.whyThis}.`,
  `Learns from: ${item.why.learnsFrom}. ${item.layers === 'layers'
    ? `Layers: ${item.layersWhy}.` : 'A flat picture.'}`,
  'No app screen, logo, readable words or figure inside the picture.',
].join('\n');

async function setOf(ctx) {
  const answer = await ctx.ask({ seat: 'director', task: directorTask(ctx) });
  const set = json(answer.text, 'the director');
  const bad = setFaults(set);
  if (bad.length) throw new Error(`the set does not stand: ${bad.join('; ')}`);
  return set;
}

async function wordsOf(ctx, set) {
  const answer = await ctx.ask({ seat: 'copy',
    task: copyTask({ ...ctx, set }) });
  const words = json(answer.text, 'the copy seat');
  if (!String(words.english ?? '').trim()) {
    throw new Error('the copy seat wrote no page');
  }
  const bare = set.items.filter((x) => !words.alt?.[x.id]).map((x) => x.id);
  if (bare.length) throw new Error(`no alt text for ${bare.join(', ')}`);
  return words;
}

async function itemOf(ctx, item) {
  if (item.kind === 'real') {
    const got = await ctx.choose({ item, screens: ctx.screens });
    return { ...item, views: got.views, rounds: got.rounds };
  }
  const got = await ctx.write({ item, brief: promptBrief(item, ctx.page) });
  if (got.faults?.length) {
    return { ...item, held: got.faults };
  }
  return { ...item, prompt: got.prompt, record: got.record };
}

/** The page's plan, or a throw at the first thing that does not stand. */
export async function planPage(ctx) {
  const set = await setOf(ctx);
  const words = await wordsOf(ctx, set);
  const items = [];
  // one at a time: the next call reads what the first cached
  for (const item of set.items) items.push(await itemOf(ctx, item));
  return { page: ctx.page, reason: set.reason, words, items };
}

const itemLines = (x, n, alt) => [
  `### ${n + 1}. ${x.id}: ${x.place}`, '',
  `Buyer's question: ${x.question}`, '',
  `Reason: for ${x.why.whom}; it must ${x.why.change}. ${x.why.scene}. ${
    x.why.whyThis}. Learns from ${x.why.learnsFrom}.`, '',
  ...(x.kind === 'real' ? [`Real screen(s): ${x.views?.join(', ')
    || 'HELD: no screen proved it'}. Proves: ${x.proves}.`]
    : [`Made by Nano Banana 3, ${x.aspect}, ${x.layers}. Prompt as it `
      + 'will be sent:', '', '```', x.prompt ?? `HELD: ${x.held}`, '```']),
  '', `Alt text: ${alt ?? ''}`, '',
];

/** The one file the owner reads. `seats`: the run's record rows. */
export function renderFile(plan, seats) {
  return [`# ${plan.page}: pictures and words for your reading`, '',
    plan.yes ? `Agreed by ${plan.yes.by}, ${plan.yes.at}.`
      : 'Nothing is made: no yes recorded. A changed prompt comes back '
        + 'to you.', '',
    '## The words as they will stand', '', plan.words.english, '',
    '## The pictures, in the page\'s order', '',
    ...plan.items.flatMap((x, n) => itemLines(x, n, plan.words.alt[x.id])),
    '## How this was made', '', ...seats.map((s) => `- ${s.seat}: step ${
      s.step}, ${s.model}, ${s.at}, USD ${s.costUsd}. Opened: ${s.opened
      .join(', ') || 'none recorded'}`), ''].join('\n');
}
