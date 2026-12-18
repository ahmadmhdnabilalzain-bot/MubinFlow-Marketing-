// Side-by-side sheets of the re-judged pairs (LEDGER 4ns): ours above
// the rival's, three frames each, with the pair's medians and verdict
// beneath, for the lead to review by eye. The sheets show rival
// pictures, so they are git-ignored (lab/*/side-by-side/) and held by
// hash in the private references repository (LEDGER 4mg, 4nx); the
// list is lab/w-effects-imagery/side-by-side.sha256.
//   node --import tsx tools/effects-imagery-sheets.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sha256 } from './lib/references.mjs';
import { verdictCounts } from './lib/verdict-void.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const OUT = path.join(root, 'lab/w-effects-imagery');
const SHEETS = path.join(OUT, 'side-by-side');
const W = 1560;

const data = (f) => `data:image/png;base64,${fs.readFileSync(f)
  .toString('base64')}`;
const aspects = (m) => Object.entries(m).filter(([, v]) => v !== null)
  .map(([k, v]) => `${k} ${v}`).join(' · ');

export function sheetHtml(pair, rec) {
  const dir = path.join(OUT, 'pairs', pair);
  const held = path.join(root, 'lab/w-effects-beat/pairs',
    `${pair}--r5`);
  const row = (d, key, label) => `<h2>${label}</h2><div class="r">${
    [1, 2, 3].map((n) => `<img src="${data(path.join(d,
      `${key}-${n}.png`))}">`).join('')}</div>`;
  const wins = rec.runs.filter((v) => v.outcome === 'win'
    && verdictCounts(v)).length;
  return `<style>body{margin:0;padding:24px;width:${W}px;
background:#16171c;color:#eee;font:15px/1.4 system-ui}
h1{font-size:22px;margin:0 0 6px}h2{font-size:14px;letter-spacing:.1em;
text-transform:uppercase;margin:18px 0 8px;opacity:.7}
.r{display:flex;gap:12px}.r img{width:${(W - 24) / 3}px;height:auto;
background:#000}p{margin:6px 0;opacity:.85}</style>
<h1>${pair}: ${wins} of ${rec.runs.length} runs won;
${rec.holds ? 'the win holds' : 'the win does not hold'}</h1>
${row(dir, 'ours', 'Ours')}${row(held, 'rival', 'Reference')}
<p>Ours, medians: ${aspects(rec.medians.ours)}</p>
<p>Reference, medians: ${aspects(rec.medians.rival)}</p>`;
}

export async function main() {
  const { launch } = await import('./lib/effects-shoot.mjs');
  const rec = JSON.parse(fs.readFileSync(path.join(OUT,
    'verdicts.json'), 'utf8'));
  fs.mkdirSync(SHEETS, { recursive: true });
  const browser = await launch();
  const lines = [];
  try {
    for (const r of rec.runs) {
      const page = await browser.newPage({ viewport: { width: W + 48,
        height: 900 } });
      await page.setContent(sheetHtml(r.pair, r));
      const file = path.join(SHEETS, `${r.pair}.png`);
      await page.screenshot({ path: file, fullPage: true });
      await page.close();
      lines.push(`${sha256(file)}  side-by-side/${r.pair}.png`);
    }
  } finally { await browser.close(); }
  fs.writeFileSync(path.join(OUT, 'side-by-side.sha256'),
    `${lines.join('\n')}\n`);
  console.log(`${lines.length} sheets`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((e) => { console.error(e.message);
    process.exitCode = 1; });
}
