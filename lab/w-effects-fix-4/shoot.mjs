// Our star and tunnel, as the beat check shoots them (own pages only).
//   node --import tsx lab/w-effects-fix-4/shoot.mjs <tag> [--pages]
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { shootPiece } from '../../tools/lib/effects-shoot.mjs';

const root = path.resolve(import.meta.dirname, '../..');
const DEMO = path.join(root, 'packages/site-shaders/demo');
const rivals = JSON.parse(fs.readFileSync(
  path.join(root, 'org/design-rivals.json'), 'utf8'));
const [tag = 'x', flag] = process.argv.slice(2);
const m = await import('../../packages/site-shaders/src/index.ts');
if (flag === '--pages') {
  for (const s of m.MARKETING_DEMOS.filter((d) =>
    ['star', 'tunnel'].includes(d.name))) {
    fs.writeFileSync(path.join(DEMO, `${s.name}.html`),
      m.marketingDemoPage(s, `stills/${s.name}.jpg`));
    fs.writeFileSync(path.join(DEMO, `${s.name}.measure.html`),
      m.marketingDemoPage(s, `stills/${s.name}.jpg`, { budget: false }));
  }
}
const pairs = rivals.pairs.filter((p) => ['star', 'tunnel']
  .includes(p.effect));
for (const p of pairs) {
  const r = rivals.rivals.find((x) => x.id === p.rival);
  const g = r.pages.find((x) => x.key === p.piece);
  const out = path.join('/tmp/claude-0/s/648379128368/scratchpad',
    tag, `${p.effect}--${g.key}`);
  await shootPiece({ url: pathToFileURL(path.join(DEMO,
    `${p.effect}.measure.html`)).href, out, key: 'ours', ours: true,
  clip: g.clip, dsf: g.dsf, waitMs: 6000 });
  console.log(out);
}
