// `node tools/lay-screens.mjs <card preview dir> <order.json>`: lays the
// real screen files of `panels.json` onto preview.png, checks each, and
// writes preview-real.png. Exit 1 when a panel does not match its file.
import fs from 'node:fs';
import path from 'node:path';
import { layScreens, screenMatches } from './lib/screen-lay.mjs';
import { screenFile } from './lib/preview-screens.mjs';

const [dir, orderFile] = process.argv.slice(2);
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const order = read(orderFile);
const panels = read(path.join(dir, 'panels.json')).panels.map((p) => {
  const source = screenFile(p.screen, order);
  if (!source) throw new Error(`no file for the screen ${p.screen}`);
  return { ...p, source };
});
const out = await layScreens(path.join(dir, 'preview.png'), panels);
fs.writeFileSync(path.join(dir, 'preview-real.png'), out);
const rows = [];
for (const p of panels) {
  rows.push({ screen: p.screen, ...await screenMatches(out, p) });
}
fs.writeFileSync(path.join(dir, 'screens.json'),
  `${JSON.stringify(rows, null, 2)}\n`);
console.log(rows.map((r) => `${r.screen}: ${r.matches ? 'matches'
  : 'DOES NOT MATCH'} (${(r.badShare * 100).toFixed(1)}% off)`).join('\n'));
if (rows.some((r) => !r.matches)) process.exitCode = 1;
