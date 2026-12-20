// Which marks of the library the kit can carry, and from what size
// (the brand kit's own legibility and palette gates decide). Writes
// tools/lib/logo-kit-marks.json; `--check` fails when it is stale.
//   node --import tsx tools/logo-kit-marks.mjs [--check]
import './lib/logo-tsx.mjs';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { LIB } from './lib/logo-lib.mjs';
import { kitMark } from './lib/logo-svg.mjs';
import { fitIdentity } from './lib/logo-kit.mjs';
import { cafeSheet } from './lib/logo-fixture.mjs';

const file = fileURLToPath(new URL('./lib/logo-kit-marks.json',
  import.meta.url));
const pal = { ground: '#fbf8f1', ink: '#1f2a1c', primary: '#556b2f',
  secondary: '#c8a24a', accent: '#8b3a2b' };

export function compute() {
  const out = {};
  for (const l of [...LIB.MARKETING_LOGOS, ...LIB.MARKETING_KIT_LOGOS]) {
    if (!kitMark(l.draw, [...l.colours, '#000000'])) continue;
    const id = fitIdentity({ mark: l.id, palette: pal }, cafeSheet());
    if (!id) console.error(`${l.id}: no size passes`);
    if (id) out[l.id] = { iconPx: id.minSize.iconPx,
      screenPx: id.minSize.screenPx };
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const text = `${JSON.stringify(compute(), null, 1)}\n`;
  if (process.argv.includes('--check')) {
    const same = fs.existsSync(file) && fs.readFileSync(file, 'utf8') === text;
    if (!same) { console.error('logo-kit-marks.json is stale'); }
    process.exitCode = same ? 0 : 1;
  } else { fs.writeFileSync(file, text); console.log(text); }
}
