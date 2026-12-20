// The live run of the logo gates (LEDGER 4ta, 4kg). Part A: every mark
// of the library through the gates that take a single mark. Part B: a
// delivery for the fixture client Rimal Roastery through all ten gates.
// Part C: faults planted in that real delivery, to see the gates fire.
//   node --import tsx tools/logo-bans-run.mjs > run.txt
import { logoBansGate } from './lib/logo-bans.mjs';
import { colourFaults } from './lib/logo-ban-colour.mjs';
import { clicheFaults } from './lib/logo-ban-cliche.mjs';
import { sizeFaults } from './lib/logo-ban-size.mjs';
import { strokeFaults } from './lib/logo-ban-stroke.mjs';
import { svgHygieneFaults } from './lib/logo-ban-svg.mjs';
import { rimalDelivery } from './lib/logo-bans-live.mjs';
import { kitBanFaults, libraryOf } from './lib/logo-ban-adapter.mjs';
import { makeKit, slugOf } from './lib/logo-kit.mjs';
import { drawRoute, markPool, OFFERED } from './lib/logo-routes.mjs';
import { cafeSheet } from './lib/logo-fixture.mjs';

const lib = await import('../packages/logo-library/src/index');
const code = (f) => /^ban-\d+ [\w-]+/.exec(f)[0];

async function partA() {
  console.log('PART A: the 75 library marks (flat, still, mark only)');
  const rows = [], total = {};
  for (const l of lib.MARKETING_LOGOS) {
    const s = lib.marketingLogoSvg(l.id, { finish: 'flat', animate: false,
      part: 'mark' });
    const f = [...await svgHygieneFaults(s),
      ...(await colourFaults(s, [])).filter((x) => !x.startsWith('ban-74')),
      ...await strokeFaults(s), ...await sizeFaults(s),
      ...clicheFaults(l, { sector: 'general' })];
    for (const c of new Set(f.map(code))) total[c] = (total[c] ?? 0) + 1;
    rows.push([l.id, f.length ? [...new Set(f.map(code))] : []]);
  }
  const clean = rows.filter((r) => !r[1].length).map((r) => r[0]);
  console.log(`marks passing every single-mark gate: ${clean.length} of `
    + `${rows.length}${clean.length ? ` (${clean.join(', ')})` : ''}`);
  console.log('marks failing, and the rules they break (listed, none '
    + 'hidden):');
  for (const [id, c] of rows.filter((r) => r[1].length)) {
    console.log(`  ${id}: ${c.join(', ')}`);
  }
  console.log('marks that break each rule:');
  for (const [c, n] of Object.entries(total).sort()) {
    console.log(`  ${c}: ${n}`);
  }
}

async function partB() {
  console.log('\nPART B: the delivery for Rimal Roastery (fixture client)');
  const d = await rimalDelivery();
  const r = await logoBansGate({ ...d, library: lib.MARKETING_LOGOS.map(
    (l) => ({ id: l.id, svg: lib.marketingLogoSvg(l.id, { finish: 'flat',
      animate: false, part: 'mark' }) })) });
  for (const [g, f] of Object.entries(r.byGate)) {
    console.log(`  gate ${g}: ${f.length ? '' : 'pass'}`);
    for (const x of f) console.log(`    ${x}`);
  }
  console.log(`  faults in all: ${r.faults.length}`);
  return d;
}

async function partC(d) {
  console.log('\nPART C: faults planted in the real delivery');
  const plants = {
    'drop shadow (114)': { master: d.master.replace('</svg>',
      '<filter id="s"><feGaussianBlur/></filter></svg>') },
    'hairline (33)': { master: d.master.replace('</svg>', '<path fill="'
      + '#0b3c5d" d="M92 0H93V30H92Z"/></svg>') },
    'sparkle tag (1)': { mark: { id: 'rimal-r', tags: ['sparkle'] } },
    'no sector (ruling 8)': { route: {} },
    'light version on the void (60)': { dark: d.light },
  };
  for (const [name, p] of Object.entries(plants)) {
    const r = await logoBansGate({ ...d, ...p });
    console.log(`  ${name}: ${[...new Set(r.faults.map(code))].join(', ')}`);
  }
}

async function partD() {
  console.log('\nPART D: the kit of the logo order (no model call): the '
    + 'route maker, then the kit the order builds, under every gate');
  const sheet = cafeSheet();
  for (const sector of [sheet.sector, 'security-hardware']) {
    const p = markPool([], sector);
    console.log(`  route maker, sector ${sector}: ${p.left} clean marks `
      + `in ${p.families} families; a set needs 5 in 4: ${p.enough ? 'ok'
        : 'NO SET CAN BE MADE (the order stops at its routes)'}`);
  }
  const route = { mark: 'flourish', palette: { ground: '#f8edd3',
    ink: '#3a2f14', primary: '#566421', secondary: '#c5c885',
    accent: '#8b3a2b' } };
  route.svg = drawRoute(route, sheet.tradeName.en);
  const kit = await makeKit(route, sheet);
  const f = await kitBanFaults(kit.files, route, sheet,
    slugOf(sheet.tradeName.en), { library: libraryOf(OFFERED.map(
      (l) => l.id)) });
  const by = {};
  for (const x of f) (by[code(x)] ??= []).push(x);
  console.log(`  kit of ${kit.files.length} files, ${kit.checks.length} `
    + `of its own checks ok: ${kit.checks.every((c) => c.ok)}`);
  console.log(`  faults under the logo bans: ${f.length} (the order's gates `
    + 'step now stops on every one)');
  for (const [c, xs] of Object.entries(by).sort()) {
    console.log(`    ${c} x${xs.length}: ${xs[0].slice(c.length + 2, 110)}`);
  }
}

await partA();
await partC(await partB());
await partD();
