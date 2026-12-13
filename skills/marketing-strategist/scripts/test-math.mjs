// Sums before a test or a survey. Usage:
//   node test-math.mjs margin <n> [p]
//   node test-math.mjs n <margin> [p]
//   node test-math.mjs geo <sigma> <areasPerArm> <weeks> [effect]
//   node test-math.mjs odds <lapsed> <active> <nLapsed> <nActive>
//   node test-math.mjs reach <json>
//   node test-math.mjs cells <json>
// Shares and margins are fractions (0.05 is 5 points); sigma and
// effect are percentage points.
import { pathToFileURL } from 'node:url';

const Z = 1.96;
const POWER_Z = 2.8; // 95% confidence, 80% power
const r2 = (x) => Math.round(x * 100) / 100;
const r3 = (x) => Math.round(x * 1000) / 1000;

export function margin(n, p = 0.5) {
  if (!(n > 0)) throw new Error('n must be above 0');
  return Z * Math.sqrt(p * (1 - p) / n);
}

export function sampleFor(m, p = 0.5) {
  if (!(m > 0)) throw new Error('margin must be above 0');
  return Math.ceil(Z * Z * p * (1 - p) / (m * m));
}

export function geo({ sigma, areas, weeks, effect }) {
  if (!(areas > 0 && weeks > 0)) throw new Error('areas, weeks > 0');
  const se = sigma * Math.SQRT2 / Math.sqrt(areas * weeks);
  const out = { se: r2(se), minEffect: Math.round(POWER_Z * se * 10) / 10 };
  if (effect !== undefined) {
    out.seen = effect >= POWER_Z * se;
    out.areaWeeksPerArm = Math.ceil(
      2 * sigma * sigma * (POWER_Z / effect) ** 2);
  }
  return out;
}

export function odds({ lapsed, active, nLapsed, nActive }) {
  const o = (s) => (s >= 1 ? null : s / (1 - s));
  const ol = o(lapsed);
  const oa = o(active);
  const ratio = ol === null || oa === null || oa === 0 ? null : ol / oa;
  return {
    oddsLapsed: ol === null ? null : r3(ol),
    oddsActive: oa === null ? null : r3(oa),
    ratio: ratio === null ? null : r2(ratio),
    thin: nLapsed < 60 || nActive < 60 || nLapsed * lapsed < 10
      || nActive * active < 10,
  };
}

export function cells({ budget, causes, minConversions, costPerConversion }) {
  const floor = minConversions * costPerConversion;
  const keep = [...causes].sort((x, y) => y.weight - x.weight)
    .slice(0, Math.max(0, Math.floor(budget / floor)));
  const dropped = causes.filter((c) => !keep.includes(c))
    .map((c) => c.name);
  const aed = new Map();
  let left = budget;
  for (;;) {
    const free = keep.filter((c) => !aed.has(c));
    const w = free.reduce((t, c) => t + c.weight, 0);
    const low = free.find((c) => left * c.weight / w < floor);
    if (!low) {
      free.forEach((c) => aed.set(c, Math.round(left * c.weight / w)));
      break;
    }
    aed.set(low, floor);
    left -= floor;
  }
  return { floor, dropped, cells: keep.map((c) => ({
    name: c.name,
    aed: aed.get(c),
    conversions: Math.floor(aed.get(c) / costPerConversion),
  })) };
}

export function reach(a) {
  const f0 = a.avgFrequency || 1;
  if (!(a.people > 0)) throw new Error('people must be above 0');
  const costPerPerson = a.spend / a.people;
  const perHead = costPerPerson * (a.frequency / f0);
  const cost = a.audience * a.share * perHead;
  return {
    costPerPerson: r2(costPerPerson),
    cost: Math.round(cost),
    fits: cost <= a.budget,
    shareBudgetReaches: r2(Math.min(1,
      a.budget / (perHead * a.audience))),
  };
}

function main([cmd, ...a]) {
  const n = a.map(Number);
  const show = (x) => console.log(JSON.stringify(x));
  if (cmd === 'margin') show({ margin: r3(margin(n[0], n[1])) });
  else if (cmd === 'n') show({ n: sampleFor(n[0], n[1]) });
  else if (cmd === 'geo') {
    show(geo({ sigma: n[0], areas: n[1], weeks: n[2], effect: n[3] }));
  } else if (cmd === 'odds') {
    show(odds({ lapsed: n[0], active: n[1], nLapsed: n[2], nActive: n[3] }));
  } else if (cmd === 'reach') show(reach(JSON.parse(a[0])));
  else if (cmd === 'cells') show(cells(JSON.parse(a[0])));
  else console.error('see the usage at the top of this file');
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  main(process.argv.slice(2));
}
