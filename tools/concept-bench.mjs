// The blind bench (LEDGER 4lk): our five approved concepts and the owner's
// five (docs/references/owner-concepts/gemini-five.md), shuffled with the
// labels removed, scored by Gemini 4 Neon on idea strength, suite fit,
// distinctness and premium feel. The call is paid, so it goes through the
// usage gateway (job, step, cap). The record it writes is what the concept
// step reads before "awaiting owner go".
//   node --import tsx tools/concept-bench.mjs --doc document.json
//     --job C-0001-J001 --out bench.json [--seed n]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { benchRecord, benchTask, blindSet, parseScores }
  from './lib/concept-bench.mjs';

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

async function main(argv) {
  const a = {};
  for (let i = 0; i < argv.length; i += 2) a[argv[i].slice(2)] = argv[i + 1];
  for (const k of ['doc', 'job', 'out']) {
    if (!a[k]) throw new Error(`--${k} is required`);
  }
  const doc = JSON.parse(fs.readFileSync(a.doc, 'utf8'));
  const { items, mapping } = blindSet(ourFive(doc),
    theirFive(fs.readFileSync(THEIRS, 'utf8')), Number(a.seed ?? 1));
  // Loaded here so the pure parts above run without tsx (tests).
  const { fetchHttp, geminiRelay, geminiReview } = await import(
    '../packages/media-gen/src/index.ts');
  const { withUsage } = await import('./lib/usage.mjs');
  const { buildSystem } = await import('./gemini-review.mjs');
  const { text: system } = buildSystem('creative-director');
  const relay = geminiRelay() ?? 'https://mf-gemini-relay.mubinflow'
    + '.workers.dev';
  const r = await withUsage({ job: a.job, step: 'concept-bench',
    role: 'creative-director' }, () => geminiReview({ http: fetchHttp,
    key: '', relay }, { phase: 'concept-bench', system,
    task: benchTask(items), files: [] }));
  if (!r.ok) throw new Error(`refused: ${r.message}`);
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
