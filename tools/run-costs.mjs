#!/usr/bin/env node
// Prints what a run folder's agent runs cost, by role, by document and
// by stage, from `<folder>/pilot/runs/*.jsonl`. Each file is one
// attempt at a task: its `start` event names the document, its system
// prompt the role, its `end` event the cost in millionths of a dollar.
// Usage: node tools/run-costs.mjs <run folder> [--json]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');

/** Stage of each document, from the lifecycle files of org/. */
export function stagesOf(root = ROOT) {
  const dir = path.join(root, 'org', 'lifecycle');
  const out = {};
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json'))) {
    const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    for (const id of Object.keys(j.artifacts ?? {})) out[id] = j.stage;
  }
  return out;
}

const field = (text, name) =>
  new RegExp(`^${name}: (.+)$`, 'm').exec(text)?.[1]?.trim();

/** One run file: its role, document, task and cost; null if empty. */
export function readRun(file) {
  const events = fs.readFileSync(file, 'utf8').split('\n')
    .filter((l) => l !== '').flatMap((l) => {
      try { return [JSON.parse(l)]; } catch { return []; }
    });
  const start = events.find((e) => e.kind === 'start');
  const end = events.findLast((e) => e.kind === 'end');
  if (!start) return null;
  const role = /^#\s+(.+)$/m.exec(start.system ?? '')?.[1]?.trim()
    ?? 'unknown';
  return { file: path.basename(file), role,
    document: field(start.task ?? '', 'artifact') ?? 'unknown',
    task: field(start.task ?? '', 'task id \\(give it as "task" to '
      + 'task_update\\)') ?? path.basename(file).split('.')[0],
    cost: end?.costMicros ?? 0, finished: end !== undefined };
}

const add = (m, k, c) => {
  const r = m.get(k) ?? { runs: 0, cost: 0 };
  r.runs += 1; r.cost += c; m.set(k, r);
};

/** The measured cost of a folder, by role, document and stage. */
export function measure(folder, root = ROOT) {
  const dir = path.join(folder, 'pilot', 'runs');
  const names = fs.existsSync(dir)
    ? fs.readdirSync(dir).filter((f) => f.endsWith('.jsonl')).sort() : [];
  const stages = stagesOf(root);
  const by = { role: new Map(), document: new Map(), stage: new Map() };
  let runs = 0; let total = 0; let open = 0;
  for (const n of names) {
    const r = readRun(path.join(dir, n));
    if (!r) continue;
    runs += 1; total += r.cost; if (!r.finished) open += 1;
    add(by.role, r.role, r.cost); add(by.document, r.document, r.cost);
    add(by.stage, stages[r.document] ?? 'unknown', r.cost);
  }
  const rows = (m) => [...m].map(([name, v]) => ({ name, ...v }))
    .sort((a, b) => b.cost - a.cost || a.name.localeCompare(b.name));
  return { runs, open, totalMicros: total, byRole: rows(by.role),
    byDocument: rows(by.document), byStage: rows(by.stage) };
}

const usd = (micros) => (micros / 1e6).toFixed(2);

function print(m) {
  const lines = [`runs: ${m.runs} (${m.open} without an end)`,
    `total: USD ${usd(m.totalMicros)}`];
  for (const [title, rows] of [['by role', m.byRole],
    ['by document', m.byDocument], ['by stage', m.byStage]]) {
    lines.push('', title);
    for (const r of rows) {
      lines.push(`  ${r.name.padEnd(34)} ${String(r.runs).padStart(4)} `
        + `runs  USD ${usd(r.cost).padStart(8)}`);
    }
  }
  return lines.join('\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [folder, flag] = process.argv.slice(2);
  if (!folder) {
    console.error('usage: node tools/run-costs.mjs <run folder> [--json]');
    process.exit(2);
  }
  const m = measure(path.resolve(folder));
  console.log(flag === '--json' ? JSON.stringify(m, null, 2) : print(m));
}
