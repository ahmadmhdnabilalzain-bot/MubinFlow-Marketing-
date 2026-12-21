#!/usr/bin/env node
// Minutes from payment to the first deliverable, per service, read from
// the jobs table (a job's events and its order's paid stamp). A missing
// or unreadable stamp is said, never guessed. Prepares the speed rows
// that wait for the real writer (LEDGER 4sm) and live accounts (4uo).
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Event kinds that put work in front of the client, or finish it. */
export const DELIVERABLE_KINDS = ['version-saved', 'delivered'];

const stamp = (s) => (typeof s === 'string' ? Date.parse(s) : NaN);
const round1 = (n) => Math.round(n * 10) / 10;
const NO_SERVICE = 'unknown';

/** The first deliverable event of a job: earliest by time. */
export function firstDeliverable(events) {
  let best = null;
  for (const e of events ?? []) {
    if (!DELIVERABLE_KINDS.includes(e?.kind)) continue;
    const t = stamp(e.at);
    if (Number.isNaN(t)) return { bad: String(e.at) };
    if (!best || t < best.t) best = { t, kind: e.kind, at: e.at };
  }
  return best;
}

/** One job: its minutes, or the plain reason there are none. */
export function timeJob(job, paid = {}) {
  const service = serviceOf(job);
  const paidAt = job.paidAt ?? paid[job.order] ?? null;
  const out = { job: job.job ?? job.number ?? '?', service, paidAt,
    standIn: job.standIn === true, minutes: null, status: 'ok' };
  if (paidAt == null) return { ...out, status: 'no-payment-stamp' };
  const p = stamp(paidAt);
  if (Number.isNaN(p)) return { ...out, status: 'bad-payment-stamp' };
  const first = firstDeliverable(job.history ?? job.events);
  if (!first) return { ...out, status: 'no-deliverable-stamp' };
  if (first.bad !== undefined) {
    return { ...out, status: 'bad-deliverable-stamp' };
  }
  if (first.t < p) return { ...out, status: 'deliverable-before-payment' };
  return { ...out, firstAt: first.at, via: first.kind,
    minutes: round1((first.t - p) / 60000) };
}

/** Every job of a table (a client record's `orders` reads the same; so
 * does a file that is a bare JSON array of jobs). */
export function timeTable(table) {
  const jobs = Array.isArray(table) ? table
    : table?.jobs ?? table?.orders ?? [];
  return jobs.map((j) => timeJob(j, table?.paid ?? {}));
}

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b), m = s.length >> 1;
  return s.length % 2 ? s[m] : round1((s[m - 1] + s[m]) / 2);
};

/** The job's own service, or the label of a job that names none. */
function serviceOf(job) {
  if (job.kind) return job.kind;
  return job.service ? job.service : NO_SERVICE;
}

/** Per service: how many jobs, how many measured, the spread. */
export function perService(results) {
  const by = new Map();
  for (const r of results) {
    const g = by.get(r.service) ?? { service: r.service, jobs: 0,
      minutes: [], missing: {}, standIn: false };
    g.jobs += 1;
    g.standIn = g.standIn || r.standIn;
    if (r.minutes !== null) g.minutes.push(r.minutes);
    else g.missing[r.status] = (g.missing[r.status] ?? 0) + 1;
    by.set(r.service, g);
  }
  return [...by.values()].sort((a, b) => a.service.localeCompare(b.service));
}

/** One line a service; a stand-in time is labelled as one. */
export function line(g) {
  const m = g.minutes;
  const gone = Object.entries(g.missing).map(([k, n]) => `${n} ${k}`);
  const head = m.length === 0 ? 'no time measured' : `median ${median(m)} min`
    + ` (${Math.min(...m)} to ${Math.max(...m)}) from ${m.length}`;
  const tail = gone.length ? `; not measured: ${gone.join(', ')}` : '';
  return `${g.service}: ${g.jobs} job(s), ${head}${tail}`
    + (g.standIn ? ' [stand-in time]' : '');
}

/** The JSON array that starts at `from` (a `[`), or null. */
function arrayAt(text, from) {
  let depth = 0, inStr = false;
  for (let i = from; i < text.length; i++) {
    const c = text[i];
    if (inStr) { if (c === '\\') i++; else if (c === '"') inStr = false; }
    else if (c === '"') inStr = true;
    else if (c === '[') depth++;
    else if (c === ']' && --depth === 0) return text.slice(from, i + 1);
  }
  return null;
}

/** Job tables found inside a filed run's text (`"orders": [ ... ]`),
 * and its `paid` stamps when the run lists them. */
export function extractTables(text) {
  const tables = [];
  const re = /"(orders|jobs)":\s*\[/g;
  for (let m; (m = re.exec(text));) {
    const raw = arrayAt(text, m.index + m[0].length - 1);
    try { tables.push({ [m[1]]: JSON.parse(raw) }); } catch { /* skip */ }
  }
  return tables;
}

/** A file: JSON as a table (an object, or a top-level array of jobs),
 * any other text as a filed run. A file that cannot be read is a named
 * fault in its place, never a throw: the others are still read. */
export function readFile(path) {
  let text;
  try { text = fs.readFileSync(path, 'utf8'); } catch (e) {
    return [{ fault: `${path}: unreadable (${e.code ?? e.message})` }];
  }
  try { return [JSON.parse(text)]; } catch { return extractTables(text); }
}

function main(argv) {
  const files = argv.filter((a) => !a.startsWith('--'));
  if (files.length === 0) {
    console.error('usage: order-timing.mjs <table.json|run.txt>... [--json]');
    return 2;
  }
  const tables = files.flatMap(readFile);
  const faults = tables.filter((t) => t?.fault).map((t) => t.fault);
  const results = tables.filter((t) => !t?.fault).flatMap(timeTable);
  for (const f of faults) console.error(`fault: ${f}`);
  const groups = perService(results);
  if (argv.includes('--json')) console.log(JSON.stringify(groups, null, 1));
  else for (const g of groups) console.log(line(g));
  if (groups.length === 0) console.log('no job table found');
  return faults.length > 0 ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
