// Moves catalogue rows of the image-effect-editor unit from gap to ours
// where the family's representative has a winning verdict file, and
// records the scores of those that lost. Run after a judged round.
//   node packages/image-effects/live/rows.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { verdictCounts } from '../../../tools/lib/verdict-void.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '../../..');
const fam = JSON.parse(fs.readFileSync(path.join(root,
  'packages/image-effects/live/families.json'), 'utf8'));
const ENGINE_FILE = { glyph: 'glyph', dither: 'dither', glint: 'glint',
  glass: 'glass', riso: 'riso', engrave: 'engrave', lens: 'lens',
  signal: 'signal', falseColour: 'tonal', solarize: 'tonal',
  emboss: 'tonal', crt: 'tonal', ink: 'tonal', letterpress: 'tonal',
  knit: 'tonal', oil: 'paint', stained: 'paint', matrix: 'matrix',
  bloomMosaic: 'matrix', pixelArt: 'matrix', contour: 'matrix',
  drift: 'matrix', melt: 'liquid', scales: 'liquid', pool: 'liquid',
  rain: 'liquid', split: 'liquid', trace: 'liquid' };

export const verdictOf = (rep, base = root) => {
  const f = path.join(base, 'lab/w-gap-image-fx/verdicts', `${rep}.json`);
  if (!fs.existsSync(f)) return null;
  const rounds = JSON.parse(fs.readFileSync(f, 'utf8')).rounds;
  const last = rounds[rounds.length - 1];
  // LEDGER 4op: a round made before the cut, or undated, is no verdict.
  if (!verdictCounts(last)) return null;
  return { file: path.relative(base, f), last };
};

export async function main() {
  const { MARKETING_PRESETS } = await import('../src/presets.ts');
  const dir = path.join(root, 'org/horizonx-catalogue');
  let moved = 0, kept = 0;
  for (const part of ['d', 'd2', 'd3']) {
    const file = path.join(dir, `${part}.json`);
    const rows = JSON.parse(fs.readFileSync(file, 'utf8'));
    for (const r of rows) {
      if (r.gap?.unit !== 'image-effect-editor') continue;
      const slug = r.url.split('/').pop();
      const rep = Object.values(fam).find((m) => m.includes(slug))?.[0];
      const v = rep && verdictOf(rep);
      if (!v) { kept++; continue; }
      const eng = MARKETING_PRESETS[slug].engine;
      if (v.last.outcome === 'win') {
        r.ours = [...new Set([...(r.ours ?? []),
          `packages/image-effects/src/engines/${ENGINE_FILE[eng]}.ts`,
          'packages/image-effects/src/presets.ts',
          'packages/image-effects/src/looks.json'])];
        r.verdict = v.file;
        delete r.gap;
        moved++;
      } else {
        const l = v.last;
        const falls = l.falls.map((x) => `${x.criterion} ${x.ours}<`
          + `${x.floor}`);
        r.gap.reason = ['Own editor built (packages/image-effects); judged',
          `round ${l.round} beside the capture: ours ${l.oursOverall}.`,
          ...falls.map((f, i) => `${i ? '' : 'Falls: '}${f}`)];
        r.gap.verdict = v.file;
        kept++;
      }
    }
    fs.writeFileSync(file, `${JSON.stringify(rows, null, 1)}\n`);
  }
  console.log(`moved ${moved}, kept as gap ${kept}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
