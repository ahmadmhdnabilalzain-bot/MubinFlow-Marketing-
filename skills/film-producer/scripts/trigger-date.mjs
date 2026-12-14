#!/usr/bin/env node
// Latest day an outside answer can arrive and still hold the deadline.
// Working week is Monday to Friday. Dates are YYYY-MM-DD (UTC).
// Usage: trigger-date.mjs spec.json
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const iso = (d) => d.toISOString().slice(0, 10);
const parse = (s) => new Date(`${s}T00:00:00Z`);
const isWork = (d, off) => ![0, 6].includes(d.getUTCDay())
  && !off.includes(iso(d));

function stepWork(date, n, off) {
  const d = parse(date);
  const dir = n < 0 ? -1 : 1;
  for (let left = Math.abs(n); left > 0;) {
    d.setUTCDate(d.getUTCDate() + dir);
    if (isWork(d, off)) left -= 1;
  }
  return iso(d);
}

function workBetween(from, to, off) {
  const d = parse(from);
  const end = parse(to);
  const dir = d <= end ? 1 : -1;
  let n = 0;
  while (iso(d) !== iso(end)) {
    d.setUTCDate(d.getUTCDate() + dir);
    if (isWork(d, off)) n += dir;
  }
  return n;
}

export function triggerDate(spec) {
  const off = spec.daysOff ?? [];
  const trigger = stepWork(spec.deadline, -spec.stepsLeft, off);
  const float = {};
  for (const [name, wait] of Object.entries(spec.waits)) {
    const arrives = stepWork(spec.today, wait, off);
    float[name] = { arrives, float: workBetween(arrives, trigger, off) };
  }
  return { trigger, float };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = process.argv[2];
  if (!file) {
    console.error('usage: trigger-date.mjs spec.json');
    process.exit(2);
  }
  console.log(JSON.stringify(
    triggerDate(JSON.parse(fs.readFileSync(file, 'utf8'))), null, 2));
}
