// The one table a proof ends with, and what the hash's todo marks are
// against main's, by name.
import { execFileSync } from 'node:child_process';

const COLS = ['cases', 'tests', 'pass', 'fail', 'skipped', 'todo', 'seconds'];

/** `asked` of `known` parts: a partial run says so. */
export function tableOf(hash, rows, known = rows.length) {
  const cell = (v) => (v === undefined ? '-' : v);
  const count = (s) => rows.filter((r) => r.status === s).length;
  const named = rows.flatMap((r) => (r.todos ?? [])
    .map((t) => `- ${r.name}: ${t}`));
  return [`# Proof of ${hash}`, '',
    `| part | result | ${COLS.join(' | ')} |`,
    `|---|---|${COLS.map(() => '---').join('|')}|`,
    ...rows.map((r) => `| ${r.name} | ${r.status}${r.why
      ? ` (${r.why})` : ''} | ${COLS.map((c) => cell(r[c])).join(' | ')} |`),
    '', `${count('PASS')} passed, ${count('FAIL')} failed, ${
      count('NOT RUN')} not run; ${rows.length} of ${known} parts asked.`,
    ...(named.length ? ['', 'todo in the runs:', ...named] : [])]
    .join('\n');
}

// a test's own mark, never a field that happens to be called todo
const MARK = '(test|it|describe)(\\.todo\\(|\\(.*[{] *todo:)';

/** The todo lines of `ref`, as `file: line`. */
export function todosAt(root, ref) {
  try {
    return execFileSync('git', ['grep', '-hE', MARK, ref, '--',
      '*.test.mjs', '*.test.ts', '*.test.tsx'],
    { cwd: root, encoding: 'utf8' }).split('\n').map((l) => l.trim())
      .filter(Boolean);
  } catch (e) {
    if (e.status === 1) return [];
    throw e;
  }
}

export function todoDrift(root, base, hash) {
  let was;
  try { was = todosAt(root, base); } catch {
    return `todo against ${base}: NOT RUN (the ref cannot be read)`;
  }
  const now = todosAt(root, hash);
  const only = (a, b) => [...new Set(a.filter((x) => !b.includes(x)))];
  const list = (mark, xs) => xs.map((x) => `${mark} ${x}`);
  const moved = [...list('+', only(now, was)), ...list('-', only(was, now))];
  return [`todo marks against ${base}: ${was.length} there, ${
    now.length} here`, ...moved].join('\n');
}
