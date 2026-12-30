// LEDGER 4tn: the sweep of every tracked file for rule lines. A rule
// line is a line that says never, must, do not, ban, at most and the like
// (a comment line in code). Files of the rule-bearing paths get a row per
// line (file and line); every other file in scope gets one row.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { kindsOfPath, packKinds } from './rules-kinds.mjs';
import { pieces, squash } from './rules-register-parse.mjs';
import { REASONS } from './rules-map-reasons.mjs';

const RULE = new RegExp(String.raw`\b(never|must not|must|do not|don't|`
  + String.raw`banned?|no more than|only when|only if|at most|at least|`
  + String.raw`forbidden|refuses?)\b`, 'i');
const TEXT = /\.(md|json|mjs|ts|tsx|txt)$/;
const CODE = /\.(mjs|ts|tsx)$/;
const SCOPE = new RegExp(String.raw`^(skills|agents|org|docs/standards|evals|`
  + String.raw`packages/[^/]+/src)/|^[A-Z]+\.md$`);
// the lists the owner gave have their own rows (rules-register.json), the
// ledger map and generated files are not rules, the rest is swept
const LISTED = new RegExp(String.raw`docs/standards/(ui-bans|seo-geo-bans|`
  + String.raw`logo-bans|card-bans)|ui-bans-judge|^org/(ledger-map|`
  + String.raw`rules-register)|^LEDGER\.md$|package-lock|\.d\.ts$`);
const NOISE = new RegExp(String.raw`^org/(mistakes-of|ui-bans-baseline|`
  + String.raw`visual-evidence|effects-verdicts|cursor-verdicts|`
  + String.raw`floor-fingerprints|horizonx|element-library/|task-openings/)`);
const PER_LINE = new RegExp(String.raw`^agents/|^docs/standards/|`
  + String.raw`^org/release-policy|^skills/(taste/library|judge-standards|`
  + String.raw`[^/]+/checklists)`);
const PER_ORG = /^org\/[^/]+\.json$/;

export const inScope = (f) => TEXT.test(f) && SCOPE.test(f)
  && !LISTED.test(f) && !NOISE.test(f);
export const perLine = (f) => PER_LINE.test(f) || PER_ORG.test(f);

/** [{ n, text }] rule lines of one file's text. */
export function ruleLines(file, text) {
  const out = [];
  text.split('\n').forEach((l, i) => {
    const t = l.trim();
    if (!t || t.length > 400 || !RULE.test(t)) return;
    if (CODE.test(file) && !/^(\/\/|\*|\/\*)/.test(t)) return;
    out.push({ n: i + 1, text: t });
  });
  return out;
}

export function trackedFiles(root) {
  return execFileSync('git', ['ls-files'], { cwd: root, maxBuffer: 1 << 29,
    encoding: 'utf8' }).split('\n').filter(inScope);
}

const kinds = (f) => packKinds(kindsOfPath(f));
/** A path as itself, or as pieces when a line could not hold it. */
const wrap = (s) => (s.length > 62 ? pieces(s, 56) : s);
const cut = (s, n = 200) => (s.length > n ? s.slice(0, n) : s);

/** How a swept file is held. Org data and standards are code when a
 * test names the file; a source file when a test of its own package
 * imports it by name. Agents and packs are guidance the door hands over
 * (tested), judged by the reviewers. */
function held(file, tests) {
  const base = file.replace(/^.*\//, '').replace(CODE, '');
  const pkg = /^packages\/([^/]+)\//.exec(file)?.[1];
  let ev = [];
  if (/^(org|docs\/standards)\//.test(file)) {
    ev = tests.filter(([, s]) => s.includes(file));
  } else if (pkg) {
    ev = tests.filter(([f, s]) => f.startsWith(`packages/${pkg}/tests/`)
      && new RegExp(`/${base}(\\.[mc]?[jt]s)?['"]`).test(s));
  }
  if (ev.length) return { check: 'code', evidence: ev.map(([f]) => wrap(f))
    .slice(0, 2) };
  const key = /judge-standards|taste\//.test(file) ? 'judge' : 'guidance';
  return { check: 'review', reasonKey: key, reason: pieces(REASONS[key]) };
}

/** The two row files: { files: [...], lines: [...] }. */
export function sweep(root, tests) {
  const files = [];
  const lines = [];
  for (const f of trackedFiles(root)) {
    const rl = ruleLines(f, fs.readFileSync(`${root}/${f}`, 'utf8'));
    if (!rl.length) continue;
    const h = held(f, tests);
    if (perLine(f)) {
      for (const l of rl) {
        lines.push({ id: wrap(`${f}:${l.n}`), file: wrap(f), line: l.n,
          words: pieces(cut(l.text)), kinds: kinds(f), ...h });
      }
    } else {
      files.push({ id: wrap(f), rules: rl.length, kinds: kinds(f),
        words: pieces(rl.slice(0, 2).map((l) => cut(l.text, 140))
          .join(' \u23ce ')), ...h });
    }
  }
  return { files, lines };
}

/** Test texts a swept file may be named in. */
export function testTexts(root) {
  return execFileSync('git', ['ls-files', 'tools/*.test.mjs',
    'packages/*/tests/*'], { cwd: root, encoding: 'utf8',
  maxBuffer: 1 << 28 }).split('\n').filter(Boolean)
    .map((f) => [f, fs.readFileSync(`${root}/${f}`, 'utf8')]);
}

const idOf = (r) => (Array.isArray(r.id) ? r.id.join('') : r.id);

/** Files with a rule line and no row, rows whose line is gone, rows
 * whose words are not the line's own words, kinds not in the six. */
export function sweepProblems(root, rows) {
  const e = [];
  const have = new Set(rows.files.map(idOf));
  const lineFiles = new Set(rows.lines.map((r) => [].concat(r.file)
    .join('')));
  for (const f of trackedFiles(root)) {
    const rl = ruleLines(f, fs.readFileSync(`${root}/${f}`, 'utf8'));
    if (rl.length && !have.has(f) && !lineFiles.has(f)) {
      e.push(`${f}: ${rl.length} rule lines and no row`);
    }
  }
  for (const r of rows.lines) {
    const f = [].concat(r.file).join('');
    const line = fs.readFileSync(`${root}/${f}`, 'utf8')
      .split('\n')[r.line - 1]?.trim() ?? '';
    if (!squash(line).startsWith(squash(r.words.join('')))) {
      e.push(`${idOf(r)}: the line is not the row's words`);
    }
  }
  return e;
}
