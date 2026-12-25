#!/usr/bin/env node
// Creator-deal arithmetic a senior would check before a report.
// Advice only: we sell no creator work until talent signs up (4so).
// Run: node creator-roi.mjs roi --fee 5500 --usage 1000 --ad 3000
//        --views 52000 --engaged 14000 --results 9
//      node creator-roi.mjs split --total 60000 --organic 35
//        --paid 45 --creators 20
//      node creator-roi.mjs rate --quote 9000 --median 40000
//        --peers 110,140
// All figures are dirhams; amounts in examples are invented.
import { fileURLToPath } from 'node:url';

const num = (v) => (v === undefined || v === '' ? NaN : Number(v));

export function roi({ fee, usage = 0, ad = 0, product = 0, views,
  engaged, results }) {
  const total = [fee, usage, ad, product]
    .map((x) => Number(x) || 0).reduce((a, b) => a + b, 0);
  const flags = [];
  if (!(total > 0)) throw new Error('total cost is zero: add fee, usage, ad');
  if (!(Number(ad) > 0)) flags.push('no-amplification-cost');
  if (Number(engaged) > Number(views)) flags.push('engaged-over-views');
  const out = { total, flags };
  if (engaged > 0) out.perEngagedView = round(total / engaged, 2);
  if (results > 0) out.perResult = round(total / results, 0);
  else flags.push('no-results-recorded');
  return out;
}

export function split({ total, organic, paid, creators, holdback = 10 }) {
  const shares = { organic, paid, creators };
  const sum = organic + paid + creators;
  const flags = [];
  if (sum !== 100) flags.push('shares-not-100');
  if (organic < 25) flags.push('organic-under-floor');
  const money = {};
  for (const k of Object.keys(shares)) {
    money[k] = round((total * shares[k]) / 100, 0);
  }
  return { sum, money, holdback: round((total * holdback) / 100, 0), flags };
}

export function rate({ quote, median, peers = [] }) {
  if (!(median > 0)) throw new Error('median views must be above zero');
  const perThousand = round(quote / (median / 1000), 0);
  const flags = [];
  if (peers.length) {
    const sorted = [...peers].sort((a, b) => a - b);
    const mid = sorted[Math.floor(sorted.length / 2)];
    if (perThousand > mid * 1.25) flags.push('over-peer-band');
    return { perThousand, peerMid: mid, flags };
  }
  flags.push('no-peer-quotes');
  return { perThousand, flags };
}

function round(x, d) { const p = 10 ** d; return Math.round(x * p) / p; }

function args(argv) {
  const o = {};
  for (let i = 1; i < argv.length; i += 2) {
    o[argv[i].replace(/^--/, '')] = argv[i + 1];
  }
  return o;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [cmd] = process.argv.slice(2);
  const a = args(process.argv.slice(2));
  try {
    let r;
    if (cmd === 'roi') {
      r = roi({ fee: num(a.fee), usage: num(a.usage) || 0,
        ad: num(a.ad) || 0, product: num(a.product) || 0,
        views: num(a.views), engaged: num(a.engaged),
        results: num(a.results) });
    } else if (cmd === 'split') {
      r = split({ total: num(a.total), organic: num(a.organic),
        paid: num(a.paid), creators: num(a.creators) });
    } else if (cmd === 'rate') {
      r = rate({ quote: num(a.quote), median: num(a.median),
        peers: a.peers ? a.peers.split(',').map(Number) : [] });
    } else throw new Error('use roi, split or rate');
    console.log(JSON.stringify(r, null, 2));
  } catch (e) { console.error(e.message); process.exit(1); }
}
