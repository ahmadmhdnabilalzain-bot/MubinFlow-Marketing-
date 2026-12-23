// Low, base, high with a ranked table. Usage:
//   node sensitivity.mjs model.json
// model.json: { "formula": "budget / cpa", "threshold": 9,
//   "inputs": { "cpa": { "base": 10, "low": 8, "high": 14,
//   "cost": true } } }
// A cost input's pessimistic end is the higher number; any other
// input's pessimistic end is the lower. threshold is the output the
// budget needs (output at or above it survives).
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

function compile(formula, names) {
  for (const n of names) {
    if (!/^[A-Za-z_]\w*$/.test(n)) throw new Error(`bad name ${n}`);
  }
  // Arithmetic on the named inputs only: the model file is data, not code.
  const rest = String(formula)
    .replace(/Math\.(min|max|abs|round|floor|ceil|sqrt|pow|exp|log)\b/g, ' ')
    .replace(/\b\d+(\.\d+)?(e[+-]?\d+)?\b/gi, ' ');
  const words = rest.match(/[A-Za-z_]\w*/g) ?? [];
  const signs = rest.replace(/[A-Za-z_]\w*/g, ' ');
  if (words.some((w) => !names.includes(w))
    || !/^[\s+\-*/%(),<>=?:]*$/.test(signs)) {
    throw new Error(`formula may only use the inputs: ${formula}`);
  }
  return new Function(...names, `return (${formula});`);
}

const r2 = (x) => Math.round(x * 100) / 100;

const ends = (i) => (i.cost
  ? { pess: i.high, opt: i.low } : { pess: i.low, opt: i.high });

export function sensitivity({ formula, inputs, threshold }) {
  const names = Object.keys(inputs);
  const f = compile(formula, names);
  const at = (pick) => f(...names.map((n) => pick(n)));
  const base = (n) => inputs[n].base;
  const cases = {
    pessimistic: at((n) => ends(inputs[n]).pess),
    base: at(base),
    optimistic: at((n) => ends(inputs[n]).opt),
  };
  const swings = names.map((name) => {
    const one = (v) => at((n) => (n === name ? v : base(n)));
    const e = ends(inputs[name]);
    const pess = one(e.pess);
    const opt = one(e.opt);
    const flips = threshold !== undefined
      && (pess >= threshold) !== (opt >= threshold);
    return { name, pess: r2(pess), opt: r2(opt),
      swing: r2(Math.abs(opt - pess)), flips };
  }).sort((a, b) => b.swing - a.swing);
  const survives = threshold === undefined ? null
    : Object.keys(cases).filter((k) => cases[k] >= threshold);
  return { cases, swings, top: swings.slice(0, 2).map((s) => s.name),
    survives };
}

function main(file) {
  const r = sensitivity(JSON.parse(fs.readFileSync(file, 'utf8')));
  console.log('pessimistic', r2(r.cases.pessimistic), 'base',
    r2(r.cases.base), 'optimistic', r2(r.cases.optimistic));
  for (const s of r.swings) {
    console.log(`${s.name}: ${s.pess} to ${s.opt}, swing ${s.swing}`
      + `${s.flips ? ', FLIPS the decision' : ''}`);
  }
  console.log(`test first: ${r.top.join(', ')}`);
  if (r.survives) console.log(`budget survives: ${r.survives.join(', ')}`);
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  main(process.argv[2]);
}
