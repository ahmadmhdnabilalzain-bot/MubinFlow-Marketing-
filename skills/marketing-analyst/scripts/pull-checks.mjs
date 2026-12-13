// Pull checks for the Marketing Analyst. Tolerances are never typed
// here: quote them from the shared table (measurement pack, data
// quality checklist, section "Tolerances") and pass them as arguments.
//   compare   --before a.csv --after b.csv --tolerance P [--recent N]
//   band      --gap P | --a X --b Y   --green G --amber A
//   dup-ratio --platform N --orders M --amber X --red Y
// Each prints its inputs and its working. Exit 2 on a usage error.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const num = (v, name) => {
  const n = Number(v);
  if (v === undefined || v === '' || Number.isNaN(n)) {
    throw new Error(`${name} is required and must be a number`);
  }
  return n;
};

function parseCsv(text) {
  const rows = text.trim().split(/\r?\n/).slice(1).filter(Boolean);
  const map = new Map();
  for (const line of rows) {
    const [date, value] = line.split(',').map((s) => s.trim());
    map.set(date, Number(value));
  }
  return map;
}

function pctChange(before, change) {
  if (before === 0) return change === 0 ? 0 : Infinity;
  return (change / Math.abs(before)) * 100;
}

function dateRow(date, before, after) {
  const change = after - before;
  return { date, before, after, change, pct: pctChange(before, change) };
}

function verdictFor(old, recent) {
  if (old.length) return 'restated';
  if (recent.length) return 'late attribution';
  return 'no change';
}

export function compare(beforeText, afterText, opts) {
  const tol = num(opts.tolerance, 'tolerance');
  const keep = opts.recent === undefined ? 3 : num(opts.recent, 'recent');
  const a = parseCsv(beforeText);
  const b = parseCsv(afterText);
  const dates = [...a.keys()].filter((d) => b.has(d)).sort();
  const rows = dates.map((d) => dateRow(d, a.get(d), b.get(d)));
  const moved = rows.filter((r) => Math.abs(r.pct) > tol);
  const cut = Math.max(rows.length - keep, 0);
  const old = moved.filter((r) => rows.indexOf(r) < cut);
  const recent = moved.filter((r) => rows.indexOf(r) >= cut);
  const largest = [...rows].sort(
    (x, y) => Math.abs(y.change) - Math.abs(x.change))[0] ?? null;
  const verdict = verdictFor(old, recent);
  return { rows, tol, keep, largest, old, recent, verdict,
    restated: old.length > 0 };
}

export function band(o) {
  const green = num(o.green, 'green');
  const amber = num(o.amber, 'amber');
  const given = o.gap !== undefined && o.gap !== '';
  const base = given ? null : num(o.b, 'b');
  const gap = given ? num(o.gap, 'gap')
    : ((num(o.a, 'a') - base) / base) * 100;
  const size = Math.abs(gap);
  const name = size <= green ? 'green' : size <= amber ? 'amber' : 'red';
  return { gap, size, green, amber, band: name, base };
}

export function dupRatio(o) {
  const platform = num(o.platform, 'platform');
  const orders = num(o.orders, 'orders');
  const amber = num(o.amber, 'amber');
  const red = num(o.red, 'red');
  const excess = Math.max(platform - orders, 0);
  const ratio = orders === 0 ? null : platform / orders;
  let level = 'green';
  if (platform === 0 && orders === 0) level = 'no data';
  else if (ratio === null || ratio > red) level = 'red';
  else if (ratio > amber) level = 'amber';
  return { platform, orders, amber, red, ratio, excess, level };
}

const fmt = (n) => (Number.isFinite(n) ? n.toFixed(2) : 'infinite');

function printCompare(r, o) {
  const out = [`inputs: before ${o.before}, after ${o.after}, tolerance `
    + `${r.tol} percent, recent dates ${r.keep}`];
  for (const x of r.rows) {
    out.push(`${x.date}: ${x.before} -> ${x.after}, change ${x.change} `
      + `(${fmt(x.pct)} percent)`);
  }
  const big = r.largest;
  out.push(big ? `largest change: ${big.date}, ${big.change}`
    : 'largest change: none (no shared dates)');
  out.push(`older dates beyond tolerance: ${r.old.length}`);
  out.push(`recent dates beyond tolerance: ${r.recent.length}`);
  out.push(`older dates restated: ${r.restated ? 'yes' : 'no'}`);
  out.push(`verdict: ${r.verdict}`);
  return out.join('\n');
}

function printBand(r) {
  const how = r.base === null ? 'gap given'
    : `gap = (a - b) / b = ${fmt(r.gap)} percent`;
  return [`inputs: gap ${fmt(r.gap)}, green to ${r.green}, amber to `
    + `${r.amber}`, how, `size ${fmt(r.size)}: green if at most `
    + `${r.green}, amber if at most ${r.amber}, red above`,
  `band: ${r.band}`].join('\n');
}

function printDup(r) {
  const work = r.ratio === null
    ? `${r.platform} / ${r.orders}: no orders, ratio undefined`
    : `${r.platform} / ${r.orders} = ${fmt(r.ratio)}`;
  return [`platform purchases: ${r.platform}`, `backend orders: ${r.orders}`,
    `levels: amber above ${r.amber}, red above ${r.red}`, work,
    `excess over orders: ${r.excess}`, `level: ${r.level}`].join('\n');
}

function flags(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i += 2) {
    if (!argv[i].startsWith('--')) throw new Error(`unexpected ${argv[i]}`);
    o[argv[i].slice(2)] = argv[i + 1];
  }
  return o;
}

export function run(argv) {
  const [cmd, ...rest] = argv;
  const o = flags(rest);
  if (cmd === 'compare') {
    const text = (f) => readFileSync(o[f], 'utf8');
    return printCompare(compare(text('before'), text('after'), o), o);
  }
  if (cmd === 'band') return printBand(band(o));
  if (cmd === 'dup-ratio') return printDup(dupRatio(o));
  throw new Error('usage: pull-checks.mjs compare|band|dup-ratio ...');
}

if (process.argv[1]
  && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(run(process.argv.slice(2)));
  } catch (err) {
    console.error(err.message);
    process.exitCode = 2;
  }
}
