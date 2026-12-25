// The price of one model call, from our own usage records: the median of
// the recorded calls of each model, at the price table's own rates.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const MODELS = ['claude-opus-5-6', 'claude-sonnet-5-6'];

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
    })).filter((r) => MODELS.includes(r.model) && r.units?.tokensOut > 0);
}

/** USD of one call at the rates of tools/lib/usage-prices.json. */
function usdOf(r, table) {
  const price = (part) => table[`anthropic/${r.model}:${part}`].micros;
  const u = r.units, hour = u.cacheWrite1h ?? 0;
  const plain = Math.max(0, u.tokensIn - u.cacheRead - u.cacheWrite);
  return (plain * price('in') + u.cacheRead * price('cache-read')
    + hour * price('cache-write-1h')
    + (u.cacheWrite - hour) * price('cache-write-5m')
    + u.tokensOut * price('out')) / 1e6;
}

export function costsPerCall(root) {
  const file = JSON.parse(fs.readFileSync(path.join(root,
    'tools/lib/usage-prices.json'), 'utf8'));
  const table = file.rows;
  const all = records(root);
  const per = Object.fromEntries(MODELS.map((m) => {
    const rs = all.filter((r) => r.model === m);
    return [m, { n: rs.length,
      usd: median(rs.map((r) => usdOf(r, table))),
      tin: median(rs.map((r) => r.units.tokensIn)),
      cached: median(rs.map((r) => r.units.cacheRead)),
      tout: median(rs.map((r) => r.units.tokensOut)) }];
  }));
  const text = ['Medians of the recorded calls; the last column is one '
    + 'call.', '', '| Model | Calls | In (cached) | Out | Per call |',
  '|---|---|---|---|---|', ...MODELS.map((m) => {
    const p = per[m];
    return `| ${m.replace('claude-', '')} | ${p.n} | ${p.tin} (${
      p.cached}) | ${p.tout} | $${p.usd.toFixed(3)} |`;
  })].join('\n');
  // a seat with no model of its own is priced as Sonnet
  return { text, of: (m) => (per[m] ?? per[MODELS[1]]).usd };
}
