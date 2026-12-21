// Beat the bar (client memory, owner rule 4vc): when results exist, the
// next order's brief states last period's figures per channel and the
// target to beat, and the monthly report compares against them. With no
// results yet it says so plainly; nothing is estimated or invented.
// A target is the last figure itself, to be beaten: never a made-up lift.

export const LOWER_BETTER = /^(cpa|cpc|cpm|cpl|cost|bounce)/;
export const NO_RESULTS = 'No results are recorded for this client yet: '
  + 'there is no bar to beat, no target is set and none is invented.';

const better = (k, a, b) => (LOWER_BETTER.test(k) ? a < b : a > b);

/** The latest period's figure of each metric, per channel: the mean of
 * the pieces' metrics for that period, weighted by impressions when
 * every piece gives them. { channel: { period, metrics } } */
export function lastFigures(record, keep = () => true) {
  const read = channelFigures(record, keep);
  const by = {};
  for (const p of record.pieces) {
    const r = p.results;
    if (!r?.metrics || !keep(r)) continue;
    (by[p.channel] ??= []).push(r);
  }
  const out = {};
  for (const [ch, rs] of Object.entries(by)) {
    const period = rs.map((r) => r.period).sort().at(-1);
    const now = rs.filter((r) => r.period === period);
    out[ch] = { period, metrics: meanOf(now) };
  }
  return { ...out, ...read };
}

/** Figures read from the daily readings win over the pieces' own: they
 * are the same ones the dashboard shows (one source). */
function channelFigures(record, keep) {
  const by = {};
  for (const c of record.channels ?? []) {
    if (!keep({ period: c.period })) continue;
    if (!by[c.channel] || c.period > by[c.channel].period) by[c.channel] = c;
  }
  return Object.fromEntries(Object.entries(by).map(([k, c]) => [k,
    { period: c.period, metrics: c.metrics }]));
}

function meanOf(rs) {
  const keys = [...new Set(rs.flatMap((r) => Object.keys(r.metrics)))];
  const w = rs.every((r) => r.impressions > 0);
  const m = {};
  for (const k of keys) {
    const have = rs.filter((r) => typeof r.metrics[k] === 'number');
    const tot = have.reduce((s, r) => s + (w ? r.impressions : 1), 0);
    m[k] = have.reduce((s, r) => s + r.metrics[k] * (w ? r.impressions : 1),
      0) / tot;
  }
  return m;
}

const fig = (k, v) => (/^(ctr|rate)/.test(k)
  ? `${(v * 100).toFixed(2)}%` : String(Number(v.toFixed(2))));

/** The brief's lines: last period's figure and the target, per channel
 * and metric. */
export function barLines(record) {
  const f = lastFigures(record);
  if (Object.keys(f).length === 0) return [NO_RESULTS];
  return Object.entries(f).flatMap(([ch, { period, metrics }]) => (
    Object.entries(metrics).map(([k, v]) => `${ch} ${k}: ${fig(k, v)} in ${
      period}; target: ${LOWER_BETTER.test(k) ? 'below' : 'above'} ${
      fig(k, v)}`)));
}

/** The formats that won: the best piece's format per channel on its
 * first metric; they may be used again (the idea, hook, visuals and copy
 * may not). */
export function winningFormats(record) {
  const out = {};
  for (const p of record.pieces) {
    const k = p.results?.metrics ? Object.keys(p.results.metrics)[0] : null;
    if (!k) continue;
    const v = p.results.metrics[k];
    const cur = out[p.channel];
    if (!cur || (cur.metric === k && better(k, v, cur.value))) {
      out[p.channel] = { format: p.format, metric: k, value: v };
    }
  }
  return Object.fromEntries(Object.entries(out).map(([c, w]) => [c,
    w.format]));
}

/** The monthly report against the bar. `now`: { channel: { metric:
 * value } } for the month. One line per channel and metric. */
export function reportAgainstBar(record, now, before) {
  const bar = lastFigures(record, before);
  const lines = [];
  for (const [ch, ms] of Object.entries(now)) {
    for (const [k, v] of Object.entries(ms)) {
      const b = bar[ch]?.metrics?.[k];
      if (b === undefined) {
        lines.push(`${ch} ${k}: ${fig(k, v)}; no earlier figure, no bar`);
      } else if (v === b) {
        lines.push(`${ch} ${k}: ${fig(k, v)} against ${fig(k, b)}: level, `
          + 'not beaten');
      } else {
        lines.push(`${ch} ${k}: ${fig(k, v)} against ${fig(k, b)}: ${
          better(k, v, b) ? 'beaten' : 'not beaten'}`);
      }
    }
  }
  return lines;
}

/** The month's report against the bar, from the record alone: the
 * figures of `period` against the latest period before it. */
export function reportForPeriod(record, period) {
  const now = Object.fromEntries(Object.entries(lastFigures(record,
    (r) => r.period === period)).map(([c, f]) => [c, f.metrics]));
  return reportAgainstBar(record, now, (r) => r.period < period);
}
