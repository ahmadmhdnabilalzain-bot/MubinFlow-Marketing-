// Studio capacity check: does the work fit the hours, and how long does
// a job wait? Little's law: work in progress = throughput x lead time
// [S8503]. Usage: node studio-capacity.mjs plan.json
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

export function studioCapacity({ people = [], jobs = [], overhead = 0.2,
  limit = 0.85 }) {
  const raw = people.reduce((s, p) => s + (p.hours - (p.away || 0)), 0);
  const capacity = Number(Math.max(0, raw * (1 - overhead)).toFixed(2));
  const demand = jobs.reduce((s, j) => s + j.hours, 0);
  if (capacity === 0) {
    return { capacity, demand, utilisation: null, status: 'no-capacity',
      leadTimeWeeks: null, wip: jobs.length };
  }
  const utilisation = demand / capacity;
  const wip = jobs.length;
  const avg = demand / Math.max(wip, 1) || 1;
  const throughput = capacity / avg; // jobs per week
  const status = utilisation > 1 ? 'overbooked'
    : utilisation > limit ? 'tight' : 'ok';
  return { capacity, demand, utilisation: Number(utilisation.toFixed(2)),
    status, wip, leadTimeWeeks: Number((wip / throughput).toFixed(2)) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = process.argv[2];
  if (!file) {
    console.error('usage: studio-capacity.mjs plan.json');
    process.exit(2);
  }
  const r = studioCapacity(JSON.parse(fs.readFileSync(file, 'utf8')));
  console.log(JSON.stringify(r, null, 2));
  process.exit(r.status === 'ok' ? 0 : 1);
}
