// The price of a talk's call. Where the probe gave the seat a real
// prompt, from that call's own size; else the median of our usage records.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { modelOfAgent } from './agent-model.mjs';

/** A model with no price row (a stand-in's) is priced as this seat's. */
const SONNET = modelOfAgent('account-manager');
/** Characters to a token, the usual estimate for English. */
const CHARS = 4;
/** A shorter input is a stand-in's own stub, not the flow's prompt. */
const REAL = 200;

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length ? s[Math.floor(s.length / 2)] : 0;
};

function records(root) {
  const files = execFileSync('git', ['ls-files', '*usage*.jsonl'],
    { cwd: root }).toString().split('\n').filter(Boolean);
  return files.flatMap((f) => fs.readFileSync(path.join(root, f), 'utf8')
    .split('\n').filter(Boolean).flatMap((l) => {
      try { return [JSON.parse(l)]; } catch { return []; }
    })).filter((r) => r.units?.tokensOut > 0);
}

/** `models`: seat to model, from org/runtime.json. */
export function pricing(root, models) {
  const table = JSON.parse(fs.readFileSync(path.join(root,
    'tools/lib/usage-prices.json'), 'utf8')).rows;
  const rate = (model, part) =>
    table[`anthropic/${model}:${part}`].micros;
  const priced = (m) => (table[`anthropic/${m}:in`] ? m : SONNET);
  const all = records(root);
  const recorded = (model) => median(all.filter((r) => r.model === model)
    .map((r) => {
      const u = r.units, hour = u.cacheWrite1h ?? 0;
      const plain = Math.max(0, u.tokensIn - u.cacheRead - u.cacheWrite);
      return (plain * rate(model, 'in')
        + u.cacheRead * rate(model, 'cache-read')
        + hour * rate(model, 'cache-write-1h')
        + (u.cacheWrite - hour) * rate(model, 'cache-write-5m')
        + u.tokensOut * rate(model, 'out')) / 1e6;
    }));
  const cache = new Map();
  const byRecords = (seat) => {
    const m = priced(models[seat]);
    if (!cache.has(m)) cache.set(m, recorded(m));
    return cache.get(m);
  };
  const bySize = (c) => {
    const m = priced(models[c.by]);
    return (Math.ceil(c.in / CHARS) * rate(m, 'in')
      + Math.ceil(c.out / CHARS) * rate(m, 'out')) / 1e6;
  };
  return { byRecords, bySize, real: (calls) => calls.every((c) =>
    c.in >= REAL) };
}
