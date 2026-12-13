#!/usr/bin/env node
// Rework plan: node rework-plan.mjs <shots.jsonl> <cost> <reserve>
//   [--easy 1.2] [--hard 2]
// Shot: {"shot":"..","class":"easy|hard|composite","attempts":N,
//   "tags":["hands","text","crowd","faces","pack"]}
// Attempts are capped at two per component (4k).
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

export const CAP = 2;
const HARD_TAGS = ['hands', 'text', 'crowd', 'faces'];

export function classOf(s) {
  const tags = s.tags || [];
  if (s.class) return s.class;
  if (tags.includes('pack')) return 'composite';
  if (tags.some((t) => HARD_TAGS.includes(t))) return 'hard';
  return 'unclassified';
}

export function plan(shots, cost, reserve, avg = { easy: 1.2, hard: 2 }) {
  const rows = shots.map((s) => {
    const cls = classOf(s);
    const base = s.attempts ?? avg[cls] ?? avg.hard;
    const attempts = Math.min(base, CAP);
    return { shot: s.shot, class: cls, attempts, capped: base > CAP,
      defaulted: cls === 'unclassified' || (!s.class && cls !== 'easy') };
  });
  const attempts = rows.reduce((a, r) => a + r.attempts, 0);
  const total = Math.round(attempts * cost * 100) / 100;
  return { rows, attempts, total, reserve, fit: total <= reserve,
    gap: Math.round((total - reserve) * 100) / 100 };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2);
  const opt = (k, d) => (a.includes(k) ? Number(a[a.indexOf(k) + 1]) : d);
  const [file, cost, reserve] = a;
  if (!file || !(Number(cost) > 0) || !(Number(reserve) >= 0)) {
    console.error('usage: rework-plan.mjs shots.jsonl cost reserve');
    process.exit(2);
  }
  const shots = fs.readFileSync(file, 'utf8').split('\n')
    .filter((s) => s.trim()).map((s) => JSON.parse(s));
  const p = plan(shots, Number(cost), Number(reserve),
    { easy: opt('--easy', 1.2), hard: opt('--hard', 2) });
  console.log(JSON.stringify(p, null, 2));
  process.exit(p.fit ? 0 : 1);
}
