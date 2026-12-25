process.env.MF_USAGE_SERVICE ??= 'website';
// The blind bench (LEDGER 4lk): our five approved concepts and the owner's
// five (docs/references/owner-concepts/gemini-five.md), shuffled with the
// labels removed, scored by the creative director's seat (Claude Opus,
// 4na) on idea strength, suite fit, distinctness and premium feel. The
// call is paid, so it goes through the usage gateway (job, step, cap).
// The record it writes is what the concept step reads before "awaiting
// owner go".
//   node tools/concept-bench.mjs --doc document.json
//     --job C-0001-J001 --out bench.json [--seed n]
import 'tsx';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ensureReferences } from './lib/ensure-references.mjs';
import { benchRecord, benchTask, blindSet, MODEL, parseScores }
  from './lib/concept-bench.mjs';
import { orderAsk } from './lib/order-context.mjs';

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ['judge:page-layout'];

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const THEIRS = path.join(ROOT, 'docs/references/owner-concepts/'
  + 'gemini-five.md');

/** The owner's five, as {title, text}, from the numbered list. */
export function theirFive(md) {
  const body = md.split(/\n\nNote:/)[0];
  const item = /^\d+\.\s+\*\*(.+?)\.?\*\*\s+([\s\S]*?)(?=^\d+\.|$(?![\s\S]))/gm;
  return [...body.matchAll(item)]
    .map((m) => ({ title: m[1].trim(),
      text: m[2].replace(/\s+/g, ' ').trim() }));
}

/** Our five approved concepts as {title, text}: the concept's own fields,
 * set out; nothing is written here. */
export function ourFive(doc) {
  return doc.body.landingConcepts.filter((c) => c.status === 'approved')
    .map((c) => ({ title: c.headline, text: [c.centralIdea,
      `Message: ${c.message}`, `Look: ${c.lookAndFeel}`,
      `Layout: ${c.layout.join(', ')}`, `Hero: ${c.heroTreatment}`,
      `Suite: ${c.suite.how}`, `Motion: ${c.motion}`].join(' ') }));
}

export async function main(argv) {
  const a = {};
  for (let i = 0; i < argv.length; i += 2) a[argv[i].slice(2)] = argv[i + 1];
  for (const k of ['doc', 'job', 'out']) {
    if (!a[k]) throw new Error(`--${k} is required`);
  }
  await ensureReferences({ pack: ['creative-director'],
    files: [path.relative(ROOT, THEIRS)] });
  const doc = JSON.parse(fs.readFileSync(a.doc, 'utf8'));
  const { items, mapping } = blindSet(ourFive(doc),
    theirFive(fs.readFileSync(THEIRS, 'utf8')), Number(a.seed ?? 1));
  // Loaded here so the pure parts above run without tsx (tests).
  const { withUsage } = await import('./lib/usage.mjs');
  const { claudeAsk: raw } = await import('./lib/claude-ask.mjs');
  const claudeAsk = orderAsk(raw, a.order);
  const { buildSystem } = await import('./media-review.mjs');
  const { text: system } = buildSystem('creative-director');
  const r = await withUsage({ actions: ACTIONS,
    job: a.job, step: 'concept-bench',
    role: 'creative-director' }, () => claudeAsk({ work: 'bench',
      model: MODEL, system,
    task: benchTask(items) }));
  const scores = parseScores(r.text, Object.keys(mapping));
  const rec = benchRecord({ mapping, scores, costUsd: r.costUsd });
  fs.writeFileSync(a.out, JSON.stringify(rec, null, 2) + '\n');
  console.log(`bench: ours ${rec.totals.ours}, theirs ${rec.totals.theirs}`
    + `${rec.beaten ? ' (BEATEN)' : ''}; cost USD ${r.costUsd}`);
  if (rec.beaten) process.exitCode = 3;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
