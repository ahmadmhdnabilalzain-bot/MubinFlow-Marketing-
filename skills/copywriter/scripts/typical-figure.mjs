#!/usr/bin/env node
// Median, 90th percentile and share over the median, per base.
// Row: { hours, delivered, disrupted }. Every row is an order placed.
import { fileURLToPath } from 'node:url';

export function median(v) {
  const s = [...v].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export function p90(v) {
  const s = [...v].sort((a, b) => a - b);
  return s[Math.ceil(0.9 * s.length) - 1];
}

export function figures(hours) {
  if (hours.length === 0) return { n: 0 };
  const med = median(hours);
  const over = hours.filter((h) => h > med).length / hours.length;
  return { n: hours.length, median: med, p90: p90(hours), shareOver: over };
}

export function byBasis(rows) {
  const keep = (f) => rows.filter(f).map((r) => r.hours);
  return {
    placed: figures(keep(() => true)),
    delivered: figures(keep((r) => r.delivered)),
    placedOutsideDisruption: figures(keep((r) => !r.disrupted)),
    deliveredOutsideDisruption: figures(
      keep((r) => r.delivered && !r.disrupted)),
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const rows = JSON.parse(process.argv[2] ?? '[]');
  console.log(JSON.stringify(byBasis(rows), null, 2));
}
