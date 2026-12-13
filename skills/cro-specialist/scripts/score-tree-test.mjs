#!/usr/bin/env node
// Scores a tree test: success, directness, first click, flags per task.
// usage: node score-tree-test.mjs results.json [--json]
// input: {"tasks":[{"id","correct":["a/b"],"responses":
//   [{"path":"a/b","firstClick":"a","direct":true}]}]}
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const PASS = 0.8; // about 80 percent or more is a good task score
const MIN_N = 15; // fewer finds only big failures
const DIRECT_WARN = 0.5; // judgment

const share = (xs, f) => (xs.length ? xs.filter(f).length / xs.length : 0);

export function scoreTask(t) {
  const ok = (r) => t.correct.includes(r.path);
  const tops = t.correct.map((c) => c.split('/')[0]);
  const n = t.responses.length;
  const success = share(t.responses, ok);
  const directness = share(t.responses, (r) => r.direct === true);
  const firstClick = share(t.responses, (r) => tops.includes(r.firstClick));
  const flags = [];
  if (n < MIN_N) flags.push(`only ${n} responses, need ${MIN_N}`);
  if (success < PASS) flags.push('success below 80 percent');
  if (success >= PASS && directness < DIRECT_WARN) {
    flags.push('found by wandering: relabel');
  }
  return { id: t.id, n, success, directness, firstClick, flags };
}

export function scoreTree(input) {
  const tasks = input.tasks.map(scoreTask);
  const failing = tasks.filter((t) => t.flags.length).map((t) => t.id);
  const len = tasks.length || 1;
  const mean = (k) => tasks.reduce((s, t) => s + t[k], 0) / len;
  return { tasks, meanSuccess: mean('success'), failing };
}

function main(argv) {
  const file = argv.find((a) => !a.startsWith('--'));
  if (!file) {
    console.error('usage: score-tree-test.mjs file.json');
    return 2;
  }
  const r = scoreTree(JSON.parse(fs.readFileSync(file, 'utf8')));
  if (argv.includes('--json')) console.log(JSON.stringify(r, null, 2));
  else {
    for (const t of r.tasks) {
      console.log(`${t.id}: success ${(t.success * 100).toFixed(0)}%, `
        + `direct ${(t.directness * 100).toFixed(0)}%, n=${t.n} `
        + (t.flags.length ? `FLAG ${t.flags.join('; ')}` : 'ok'));
    }
    console.log(`mean success ${(r.meanSuccess * 100).toFixed(0)}%`);
  }
  return r.failing.length ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
