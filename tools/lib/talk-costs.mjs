// The price of one model call, from our own usage records: the median of
// the recorded calls of each model, priced two ways.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const RUNTIME = new URL('../../org/runtime.json', import.meta.url);
/** The models the agents run on: the ones whose calls are priced. */
const MODELS = [...new Set(Object.values(
  JSON.parse(fs.readFileSync(RUNTIME, 'utf8')).models))];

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

/** USD of one call; `read` is the price of a cached input token as a
 * share of the input price, null for the price table's own. */
function usdOf(r, table, read) {
  const price = (part) => table[`anthropic/${r.model}:${part}`].micros;
  const u = r.units, hour = u.cacheWrite1h ?? 0;
  const plain = Math.max(0, u.tokensIn - u.cacheRead - u.cacheWrite);
  const cached = read === null ? price('cache-read') : price('in') * read;
  return (plain * price('in') + u.cacheRead * cached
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
      tenth: median(rs.map((r) => usdOf(r, table, 0.1))),
      ours: median(rs.map((r) => usdOf(r, table, null))),
      tin: median(rs.map((r) => r.units.tokensIn)),
      cached: median(rs.map((r) => r.units.cacheRead)),
      tout: median(rs.map((r) => r.units.tokensOut)) }];
  }));
  const text = ['Medians of the recorded calls; the last two columns are '
    + 'one call.', '', '| Model | Calls | In (cached) | Out | Tenth | Ours |',
  '|---|---|---|---|---|---|', ...MODELS.map((m) => {
    const p = per[m];
    return `| ${m.replace('claude-', '')} | ${p.n} | ${p.tin} (${
      p.cached}) | ${p.tout} | $${p.tenth.toFixed(3)} | $${
      p.ours.toFixed(3)} |`;
  })].join('\n');
  // a seat with no model of its own is priced as Sonnet
  return { text, of: (m) => (per[m] ?? per[MODELS[1]]).tenth };
}
