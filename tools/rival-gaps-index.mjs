// Writes docs/plan/rival-gaps.md from org/rival-gaps/*.json: counts of
// rows open, building, closed, excepted and after launch. Never edited by hand.
//   node tools/rival-gaps-index.mjs [--check]
import fs from 'node:fs';
import { SERVICES, counts, launchGate, readGaps }
  from './lib/rival-gaps.mjs';
import { pathToFileURL } from 'node:url';

const OUT = new URL('../docs/plan/rival-gaps.md', import.meta.url).pathname;

export function indexText() {
  const lines = ['# Rival gaps (generated)', '',
    'Made by `node tools/rival-gaps-index.mjs`; do not edit by hand.',
    'A service launches only with no open or building row (LEDGER 4sl).',
    ''];
  for (const s of SERVICES) {
    const d = readGaps(s), n = counts(d), g = launchGate(s, d);
    lines.push(`- **${s}**: ${d.rows.length} rows`,
      `  - open ${n.open}, building ${n.building}`,
      `  - closed ${n['closed-with-proof']}, excepted ${n.exception}, `
      + `after launch ${n['after-launch']}`,
      `  - gate: ${g.ok ? 'open' : 'refuses'}`);
  }
  return `${lines.join('\n')}\n`;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const text = indexText();
  if (process.argv.includes('--check')) {
    const have = fs.existsSync(OUT) && fs.readFileSync(OUT, 'utf8');
    if (have !== text) {
      console.error('rival-gaps.md is out of date'); process.exit(1);
    }
  } else fs.writeFileSync(OUT, text);
}
