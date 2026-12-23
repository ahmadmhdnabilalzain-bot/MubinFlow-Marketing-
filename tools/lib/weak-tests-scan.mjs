// Finds tests that cannot fail, by reading the parsed test file: no
// assertion reached, an assertion on a constant, assertions only inside
// a loop over a list that may be empty, `every` on a possibly empty list,
// and a search of source text standing in for behaviour. It reads one
// file at a time, so it can miss and it can be wrong: a finding is a
// place to look, and the filed list holds the ones already there.
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';

const { parse } = createRequire(import.meta.url)('@babel/parser');

// a call that can fail the test by itself
const ASSERTS = /^(expect|assert|check|verify|must|wants|prove|fail|need)/i;
const WAITS = /^(waitFor|runScriptTests|rejects|refuses|exec\w*Sync$)/;
const LOOPS = ['ForOfStatement', 'ForStatement', 'ForInStatement',
  'WhileStatement'];

export function walk(node, visit, up = []) {
  if (!node || typeof node.type !== 'string') return;
  visit(node, up);
  for (const [k, v] of Object.entries(node)) {
    if (k === 'loc' || k.endsWith('Comments')) continue;
    for (const c of Array.isArray(v) ? v : [v]) {
      if (c && typeof c.type === 'string') walk(c, visit, [...up, node]);
    }
  }
}

/** The leftmost name of `a.b().c`, and the last one. */
const rootName = (n) => (!n ? undefined : n.type === 'Identifier'
  ? n.name : rootName(n.object ?? n.callee ?? n.expression));
const lastOf = (n) => (n?.type === 'Identifier' ? n.name
  : n?.property?.name ?? (n?.callee ? lastOf(n.callee) : undefined));

const isAssert = (n, helpers) => {
  if (n.type === 'ThrowStatement') return true;
  if (n.type !== 'CallExpression') return false;
  const names = [rootName(n.callee), lastOf(n.callee)].filter(Boolean);
  return names.some((x) => ASSERTS.test(x) || WAITS.test(x)
    || helpers.has(x));
};

/** Functions of this file that assert, directly or through another. */
function helpersOf(ast) {
  const fns = new Map();
  walk(ast, (n) => {
    const name = n.id?.name;
    const fn = n.type === 'VariableDeclarator' ? n.init : n;
    if (name && /Function/.test(fn?.type ?? '')) fns.set(name, fn);
  });
  const found = new Set();
  for (let pass = 0; pass < 3; pass++) {
    for (const [name, fn] of fns) {
      walk(fn, (n) => { if (isAssert(n, found)) found.add(name); });
    }
  }
  return found;
}

const literal = (n) => ['BooleanLiteral', 'NumericLiteral', 'StringLiteral',
  'NullLiteral'].includes(n?.type);

/** An assertion whose outcome is written in the test. */
function constant(n) {
  if (n.type !== 'CallExpression') return false;
  const [a, b] = n.arguments;
  if (n.callee.name === 'expect') return literal(a);
  if (rootName(n.callee) !== 'assert') return false;
  const last = lastOf(n.callee);
  if (last === 'ok' || n.callee.name === 'assert') {
    return literal(a) && !!a.value;
  }
  return /equal/i.test(last) && literal(a) && literal(b);
}

/** Names bound at the top of the file to a list written out in full. */
function fixedLists(ast) {
  const out = new Set();
  walk(ast, (n) => {
    if (n.type !== 'VariableDeclarator') return;
    const v = n.init?.type === 'TSAsExpression' ? n.init.expression : n.init;
    if ((v?.type === 'ArrayExpression' && v.elements.length)
      || (v?.type === 'ObjectExpression' && v.properties.length)) {
      out.add(n.id.name);
    }
  });
  return out;
}

// a constant by its name (LANGS, PAGES) is a list written out somewhere
const written = (n, fixed) => (n?.type === 'ArrayExpression'
  && n.elements.length > 0) || fixed.has(n?.name)
  || /^[A-Z][A-Z0-9_]+$/.test(n?.name ?? '')
  || (n?.type === 'CallExpression' && n.callee.name === 'nonEmpty')
  || (n?.type === 'TSAsExpression' && written(n.expression, fixed))
  || (n?.type === 'CallExpression'
    && rootName(n.callee) === 'Object'
    && written(n.arguments[0], fixed));

/** The list a loop or `forEach` runs over. */
const listOf = (n) => (n.type === 'ForOfStatement' ? n.right
  : n.type === 'CallExpression' && lastOf(n.callee) === 'forEach'
    ? n.callee.object : n.type === 'ForStatement'
      && n.test?.right?.type !== 'NumericLiteral' ? null : undefined);

/** Is what the list holds asserted anywhere in the test? */
const sized = (text, list, src) => {
  const name = src.slice(list.start, list.end);
  return [name, rootName(list)].some((x) => {
    if (!x) return false;
    const v = x.replace(/\W/g, '\\$&');
    return new RegExp(`${v}[\\w.?!\\[\\]]*(\\.length|\\.size)\\b`
      + `|${v}[\\w.?!\\[\\]]*\\)\\.(toHaveLength|toEqual|toStrictEqual`
      + `|toContain|toMatchObject)\\b|assert\\.\\w*[Ee]qual\\(\\s*${v}\\b`)
      .test(text);
  });
};

function loopOnly(body, ctx) {
  let inside = 0, outside = 0, list = null;
  walk(body, (n, up) => {
    if (!isAssert(n, ctx.helpers)) return;
    const loop = up.find((u) => LOOPS.includes(u.type)
      || (u.type === 'CallExpression' && lastOf(u.callee) === 'forEach'));
    const over = loop && listOf(loop);
    if (!over || written(over, ctx.fixed)) { outside++; return; }
    inside++;
    list = over;
  });
  return inside > 0 && outside === 0
    && !sized(ctx.text(body), list, ctx.src);
}

function everyOnMaybeEmpty(body, ctx) {
  let found = false;
  walk(body, (n, up) => {
    if (n.type !== 'CallExpression' || lastOf(n.callee) !== 'every') return;
    const list = n.callee.object;
    if (up.some((u) => isAssert(u, ctx.helpers))
      && !written(list, ctx.fixed)
      && !sized(ctx.text(body), list, ctx.src)) found = true;
  });
  return found;
}

const SOURCE = /\.(tsx?|mjs|jsx?)['"`]/;

/** Every assertion of the test reads the text of a source file. */
function sourceSearch(body, ctx) {
  const texts = new Set();
  walk(body, (n) => {
    if (n.type === 'VariableDeclarator' && n.init
      && /\b(readFileSync|read)\(/.test(ctx.text(n.init))
      && SOURCE.test(ctx.text(n.init))) texts.add(n.id.name);
  });
  if (!texts.size) return false;
  const all = [];
  walk(body, (n, up) => {
    if (isAssert(n, ctx.helpers) && !up.some((u) => isAssert(u,
      ctx.helpers))) all.push(ctx.text(n));
  });
  return all.length > 0 && all.every((a) => [...texts].some((t) =>
    new RegExp(`\\b${t}\\b`).test(a)));
}

/** The name and body of an `it(...)` or `test(...)` call, else null. */
function testOf(n, src) {
  if (n.type !== 'CallExpression') return null;
  const root = rootName(n.callee);
  if (root !== 'it' && root !== 'test') return null;
  const how = src.slice(n.callee.start, n.callee.end);
  if (/\.(skip|todo|skipIf)\b/.test(how)) return null;
  const [name] = n.arguments;
  const fn = n.arguments.find((a) => /Function/.test(a.type));
  if (!fn || !name || name === fn) return null;
  return { name: src.slice(name.start, name.end).replace(/\s+/g, ' '),
    body: fn.body, line: n.loc.start.line };
}

export const idOf = (rule, name) => `${rule}:${createHash('sha1')
  .update(name).digest('hex').slice(0, 10)}`;

function rulesOf(body, ctx) {
  let any = false, fixedValue = false;
  walk(body, (n) => {
    if (isAssert(n, ctx.helpers)) any = true;
    if (constant(n)) fixedValue = true;
  });
  // a body that is one call of a named helper asserts where it lives
  const delegated = body.type !== 'BlockStatement';
  return [!any && !delegated && 'no-assertion',
    fixedValue && 'constant', loopOnly(body, ctx) && 'loop-only',
    everyOnMaybeEmpty(body, ctx) && 'every',
    sourceSearch(body, ctx) && 'source-search'].filter(Boolean);
}

/** [{ rule, name, line, id }] for one test file's text. */
export function scan(src) {
  const ast = parse(src, { sourceType: 'module', errorRecovery: true,
    plugins: ['typescript', 'jsx'] });
  const ctx = { src, helpers: helpersOf(ast), fixed: fixedLists(ast),
    text: (n) => src.slice(n.start, n.end) };
  const out = [];
  walk(ast, (n) => {
    const t = testOf(n, src);
    if (!t) return;
    for (const rule of rulesOf(t.body, ctx)) {
      out.push({ rule, name: t.name, line: t.line, id: idOf(rule, t.name) });
    }
  });
  return out;
}
