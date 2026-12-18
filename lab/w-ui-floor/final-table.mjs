// Writes final-scores.md from the judged verdicts of one round: per
// family the median of the runs, ours beside the best reference on each
// point and aspect, who the best was, what falls short and the cost.
//   node lab/w-ui-floor/final-table.mjs <round>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const round = process.argv[2];
const dir = path.join(here, 'judged', round);
const fams = ['actions-inputs', 'navigation', 'cards-lists', 'proof',
  'overlays', 'data-display', 'pricing', 'hero'];
const POINTS = ['type', 'colour', 'layout', 'imagery', 'clarity',
  'navigation'];
const out = [`# Round ${round}: ours beside the best reference, median of `
  + 'three judgements of each family', '',
'Scores are 0 to 10; each cell is ours / the best reference (who). A cell '
  + 'marked `<` is below the best. "-" is not shown in the picture, so not '
  + 'scored. Summaries are the contract\'s aesthetics, usability and '
  + 'originality.', ''];
let spend = 0;
for (const f of fams) {
  const v = JSON.parse(fs.readFileSync(path.join(dir, `${f}.json`),
    'utf8'));
  spend += v.costUsd;
  const best = (get) => {
    let top = null;
    for (const r of v.references) {
      const x = get(r);
      if (typeof x === 'number' && (top === null || x > top.x)) {
        top = { x, id: r.id };
      }
    }
    return top;
  };
  const cell = (ours, top) => `${ours ?? '-'} / ${top?.x ?? '-'}`
    + (top ? ` (${top.id.split('.')[0]})` : '')
    + (typeof ours === 'number' && top && ours < top.x ? ' <' : '');
  out.push(`## ${f}`, '', '| aspect | ours / best |', '|---|---|');
  for (const k of POINTS) {
    out.push(`| ${k} | ${cell(v.ours[k], best((r) => r.scores[k]))} |`);
  }
  for (const [k, a] of Object.entries(v.aspects)) {
    const top = best((r) => a.refs[r.id]);
    out.push(`| ${k} | ${cell(a.ours, top)} |`);
  }
  out.push(`| originality | ${cell(v.oursOriginality,
    best((r) => r.originality))} |`, '');
  const s = v.summary;
  out.push(`Summaries: aesthetics ${s.ours.aesthetics} / `
    + `${s.best.aesthetics}, usability ${s.ours.usability} / `
    + `${s.best.usability}, originality ${s.ours.originality} / `
    + `${s.best.originality}. Overall ${v.oursOverall}. `
    + `Outcome: ${v.outcome}. Not seen: ${v.notSeen.join(', ') || 'none'}.`,
  `Falls short: ${[...v.falls.map((x) => `${x.criterion} ${x.ours}<`
    + `${x.floor}`), ...v.aspectFalls.map((x) => `${x.aspect} ${x.ours}<`
    + `${x.floor}`)].join(', ') || 'none'}. Cost USD ${v.costUsd.toFixed(2)}.`,
  '');
}
out.push(`Spend of this round: USD ${spend.toFixed(2)}.`);
fs.writeFileSync(path.join(here, `final-scores-${round}.md`),
  out.join('\n') + '\n');
console.log(out.join('\n'));
