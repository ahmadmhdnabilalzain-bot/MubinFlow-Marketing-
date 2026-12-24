// Which marks of the library the kit can carry, and from what size
// (the brand kit's own legibility and palette gates decide). Writes
// tools/lib/logo-kit-marks.json; `--check` fails when it is stale.
//   node --import tsx tools/logo-kit-marks.mjs [--check]
import './lib/logo-tsx.mjs';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { LIB } from './lib/logo-lib.mjs';
import { kitMark } from './lib/logo-svg.mjs';
import { fitIdentity } from './lib/logo-kit.mjs';
import { cafeSheet } from './lib/logo-fixture.mjs';
import { drawnSample } from './lib/lettering-sample.mjs';

const BK = '../packages/brand-kit/src/';
const bk = (f) => import(new URL(BK + f, import.meta.url).href);
const { parseIdentity } = await bk('index.ts');
const [{ appIconFiles }, { coverFiles }, { mockupFiles }, { socialFiles }] =
  await Promise.all(['app-icons.ts', 'covers.ts', 'mockups.ts', 'social.ts']
    .map(bk));

/** What an order delivers beyond the small kit: a mark that fails here
 * would be refused after the client has picked it. */
export function deliveryFaults(id) {
  const full = parseIdentity(id);
  return [appIconFiles, coverFiles, mockupFiles, socialFiles]
    .flatMap((f) => f(full)).flatMap((f) => f.checks)
    .filter((c) => !c.ok).flatMap((c) => c.detail);
}

const file = fileURLToPath(new URL('./lib/logo-kit-marks.json',
  import.meta.url));
const pal = { ground: '#fbf8f1', ink: '#1f2a1c', primary: '#556b2f',
  secondary: '#c8a24a', accent: '#8b3a2b' };

/** The marks that pass; `part` of `of` takes every of-th mark. */
export function compute(part = 0, of = 1) {
  const out = {};
  const all = [...LIB.MARKETING_LOGOS, ...LIB.MARKETING_KIT_LOGOS];
  for (const l of all.filter((_, i) => i % of === part)) {
    if (!kitMark(l.draw, [...l.colours, '#000000'])) continue;
    const id = fitIdentity(drawnSample({ mark: l.id, palette: pal },
      cafeSheet()), cafeSheet());
    if (!id) console.error(`${l.id}: no size passes`);
    const faults = id ? deliveryFaults(id) : [];
    if (faults.length) console.error(`${l.id}: ${faults.join('; ')}`);
    if (id && !faults.length) out[l.id] = { iconPx: id.minSize.iconPx,
      screenPx: id.minSize.screenPx };
  }
  return out;
}

const run = promisify(execFile);
const self = fileURLToPath(import.meta.url);

/** One part of the list, worked out in its own process. */
export async function computePart(part, of) {
  const r = await run(process.execPath,
    ['--import', 'tsx', self, '--part', `${part}/${of}`]);
  process.stderr.write(r.stderr);
  return JSON.parse(r.stdout);
}

/** The ids `part` of `of` answers for. */
export const partIds = (part, of) => [...LIB.MARKETING_LOGOS,
  ...LIB.MARKETING_KIT_LOGOS].filter((_, i) => i % of === part)
  .map((l) => l.id);

/** The whole list, worked out on every core and put in library order. */
export async function computeAll(of = Math.min(4, availableParallelism())) {
  const parts = await Promise.all(Array.from({ length: of },
    (_, k) => computePart(k, of)));
  const got = Object.assign({}, ...parts);
  return Object.fromEntries([...LIB.MARKETING_LOGOS,
    ...LIB.MARKETING_KIT_LOGOS].filter((l) => got[l.id])
    .map((l) => [l.id, got[l.id]]));
}

if (process.argv[1] === self) {
  const at = process.argv.indexOf('--part');
  if (at > 0) {
    const [k, of] = process.argv[at + 1].split('/').map(Number);
    console.log(JSON.stringify(compute(k, of)));
  } else {
    const text = `${JSON.stringify(await computeAll(), null, 1)}\n`;
    if (process.argv.includes('--check')) {
      const same = fs.existsSync(file)
        && fs.readFileSync(file, 'utf8') === text;
      if (!same) { console.error('logo-kit-marks.json is stale'); }
      process.exitCode = same ? 0 : 1;
    } else { fs.writeFileSync(file, text); console.log(text); }
  }
}
