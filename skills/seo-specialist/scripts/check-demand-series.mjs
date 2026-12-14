#!/usr/bin/env node
// Checks a monthly demand series before any forecast.
// usage: node check-demand-series.mjs series.json [--json]
// input: [{ "month": "2024-03", "value": 120 }, ...] or [["2024-03", 120]]
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const f = (severity, rule, detail) => ({ severity, rule, detail });

function norm(items) {
  return items.map((i) => (Array.isArray(i)
    ? { month: i[0], value: i[1] } : i));
}

function monthNumber(m) {
  const x = /^(\d{4})-(\d{2})$/.exec(String(m));
  if (!x || +x[2] < 1 || +x[2] > 12) return null;
  return +x[1] * 12 + (+x[2] - 1);
}

export function median(a) {
  const s = [...a].sort((p, q) => p - q);
  const h = s.length >> 1;
  return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2;
}

export function checkSeries(input) {
  const rows = norm(input);
  const out = [];
  if (rows.length === 0) {
    return [f('error', 'empty series', 'no months supplied')];
  }
  const nums = rows.map((r) => monthNumber(r.month));
  if (nums.some((n) => n === null)) {
    return [f('error', 'bad month', 'use YYYY-MM for every row')];
  }
  const order = nums.every((n, i) => i === 0 || n > nums[i - 1]);
  if (!order) out.push(f('error', 'not in order', 'sort, no repeats'));
  const span = Math.max(...nums) - Math.min(...nums) + 1;
  if (span > rows.length) {
    out.push(f('error', 'missing months',
      `${span - rows.length} month(s) absent in the span`));
  }
  if (rows.length < 24) {
    out.push(f('error', 'under 24 months',
      `${rows.length} months: give the month pattern only, no forecast`));
  } else if (rows.length < 36) {
    out.push(f('warn', 'under 36 months',
      'one or two seasons: widen the range and backtest on 6 months'));
  }
  const vals = rows.map((r) => Number(r.value));
  const bad = vals.filter((v) => !Number.isFinite(v) || v < 0).length;
  if (bad) out.push(f('error', 'bad values', `${bad} negative or missing`));
  const zeros = vals.filter((v) => v === 0).length;
  if (zeros) out.push(f('warn', 'zero months',
    `${zeros} zero(s): low volume reads as zero, or tracking broke`));
  const good = vals.filter((v) => Number.isFinite(v) && v > 0);
  if (good.length >= 6) {
    const med = median(good);
    const top = Math.max(...good);
    if (top > 4 * med) {
      out.push(f('warn', 'single spike',
        `peak ${top} is over 4 times the median ${med}: campaign or news?`));
    }
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = process.argv[2];
  if (!file) {
    console.error('usage: check-demand-series.mjs series.json [--json]');
    process.exit(2);
  }
  const res = checkSeries(JSON.parse(fs.readFileSync(file, 'utf8')));
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify(res, null, 2));
  } else if (res.length === 0) {
    console.log('ok: series passes the checks');
  } else {
    for (const r of res) console.log(`${r.severity}: ${r.rule} - ${r.detail}`);
  }
  process.exit(res.some((r) => r.severity === 'error') ? 1 : 0);
}
