// Lists tests whose every assertion only says that something is absent:
// such a test passes when nothing at all happened. A test that says a
// thing is refused must also show the refusal, or what stayed.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { parse } from '@babel/parser';

const NEG_ASSERT = new RegExp('^(doesNot(Match|Throw|Reject)'
  + '|not(Deep)?(Strict)?Equal|notDeepStrictEqual)$');
const ABSENCE = /\.(includes|some|test|has)\(/;
const EMPTY = /^\[\s*\]$/;

/** Does `.matcher(arg)` say only that nothing is there? */
const nothing = (name, arg) => name === 'toBeUndefined'
  || (/^to(Strict)?Equal$/.test(name) && EMPTY.test(arg ?? ''))
  || (name === 'toHaveLength' && arg === '0');

/** 'negative', 'positive' or null for a node that is no assertion.
 * `of` gives a node's own source text. */
function kind(node, of) {
  if (node.type !== 'CallExpression') return null;
  const callee = of(node.callee);
  const args = node.arguments.map(of);
  const object = node.callee.type === 'MemberExpression'
    ? of(node.callee.object) : '';
  if (/^expect(\.soft)?\(/.test(object)) {
    if (/\.not$/.test(object)) return 'negative';
    const name = node.callee.property.name;
    const off = name === 'toBe' && args[0] === 'false';
    return (off && ABSENCE.test(object)) || nothing(name, args[0])
      ? 'negative' : 'positive';
  }
  const m = /^(?:assert|t\.assert)(?:\.strict)?(?:\.(\w+))?$/.exec(callee);
  if (m) {
    const name = m[1] ?? 'ok';
    if (NEG_ASSERT.test(name)) return 'negative';
    if (name === 'ok' && args[0]?.startsWith('!')) return 'negative';
    if (/^(deep)?(Strict)?Equal$/i.test(name) && EMPTY.test(args[1] ?? '')) {
      return 'negative';
    }
    if (/equal/i.test(name) && args[1] === 'false'
      && ABSENCE.test(args[0])) return 'negative';
    return 'positive';
  }
  // a helper that checks for the test is taken at its word
  return /^(expect|assert|check|must)[A-Z]\w*$/.test(callee)
    ? 'positive' : null;
}

const TEST = /^(it|test)(\.(each|only|concurrent)(\([\s\S]*\))?)?$/;

function walk(node, visit) {
  if (!node || typeof node.type !== 'string') return;
  visit(node);
  for (const v of Object.values(node)) {
    if (Array.isArray(v)) v.forEach((x) => walk(x, visit));
    else if (v && typeof v.type === 'string') walk(v, visit);
  }
}

/** The negative-only tests of one source text: [{ name, line }]. */
export function negativeOnly(text, file = 'x.ts') {
  const tree = parse(text, { sourceType: 'module', errorRecovery: true,
    plugins: [...(/\.tsx?$/.test(file) ? ['typescript'] : []), 'jsx'] });
  const of = (n) => text.slice(n.start, n.end);
  const out = [];
  walk(tree.program, (node) => {
    if (node.type !== 'CallExpression' || !TEST.test(of(node.callee))) return;
    const body = node.arguments.find((a) => /Function/.test(a.type));
    if (!body) return;
    const seen = [];
    walk(body, (n) => { const k = kind(n, of); if (k) seen.push(k); });
    if (seen.length && seen.every((k) => k === 'negative')) {
      out.push({ name: of(node.arguments[0]).slice(1, -1),
        line: node.loc.start.line });
    }
  });
  return out;
}

/** Every negative-only test in the tracked test files under `root`. */
export function negativeOnlyUnder(root) {
  const files = execFileSync('git', ['ls-files', '-z'], { cwd: root,
    encoding: 'utf8', maxBuffer: 1 << 27 }).split('\0')
    .filter((f) => /\.test\.(tsx?|mjs|js)$/.test(f));
  return files.flatMap((f) => negativeOnly(
    fs.readFileSync(`${root}/${f}`, 'utf8'), f)
    .map((t) => ({ file: f, ...t })));
}
