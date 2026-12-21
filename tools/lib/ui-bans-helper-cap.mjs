// The pixel ratio cap may come from the site runtime's shared helper
// (4sh-67, lead ruling 2026-12-21). The file is parsed, and accepted only
// when every ratio it gives a renderer (setPixelRatio, a pixelRatio, dpr
// or resolution option, a canvas size factor) is the helper's result, a
// const holding exactly it, or Math.min of it, and the pause is proven
// (ui-bans-helper-pause.mjs). Anything unproven, a parse failure or a
// missing parser is a finding.
// Not seen: whether a function the file refers to ever runs; an export
// nobody imports; a renderer reached through a computed member name;
// ratios set by another file or inside a library; a later write to the
// pause flag that undoes the observer.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { K, all, bare, is, isConst, reachability, resolve, withTree }
  from './ts-tree.mjs';
import { pauses } from './ui-bans-helper-pause.mjs';

export const HELPER = 'packages/site-runtime/src/capabilities.ts';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '../..');
const readHelper = () => fs.readFileSync(path.join(ROOT, HELPER), 'utf8');

const num = (e) => is(bare(e), 'NumericLiteral') ? Number(bare(e).text) : null;
const math = (e, ...fns) => is(e, 'CallExpression')
  && is(e.expression, 'PropertyAccessExpression')
  && e.expression.expression.text === 'Math'
  && resolve(e.expression.expression) === null
  && fns.includes(e.expression.name.text)
  && ![...e.arguments].some((a) => is(a, 'SpreadElement'));

function constValue(id) {
  const d = resolve(id);
  const plain = d && is(d, 'VariableDeclaration') && is(d.name, 'Identifier');
  return plain && isConst(d) ? d.initializer : undefined;
}

// Is this expression the helper's answer, or no more than it?
function capped(ctx, expr) {
  const e = bare(expr);
  if (is(e, 'Identifier')) {
    const v = constValue(e);
    return !!v && capped(ctx, v);
  }
  if (math(e, 'min')) return [...e.arguments].some((a) => capped(ctx, a));
  return is(e, 'CallExpression') && is(e.expression, 'Identifier')
    && resolve(e.expression) === ctx.helper;
}

// A length in CSS pixels, with no ratio in it.
function dimension(e) {
  if (!is(e, 'PropertyAccessExpression')) return false;
  if (/^(client|offset|inner)(Width|Height)$/.test(e.name.text)) return true;
  if (!/^(width|height)$/.test(e.name.text)) return false;
  let from = bare(e.expression);
  if (is(from, 'Identifier')) from = bare(constValue(from));
  return is(from, 'CallExpression')
    && from.expression.name?.text === 'getBoundingClientRect';
}

// A canvas size: 'cap' when the helper is its only factor, 'plain' when
// it has no factor at all, false when that cannot be proven.
function size(ctx, expr) {
  const e = bare(expr);
  if (num(e) !== null || dimension(e)) return 'plain';
  if (is(e, 'Identifier')) {
    const v = constValue(e);
    return !!v && size(ctx, v);
  }
  if (math(e, 'round', 'floor', 'ceil')) return size(ctx, e.arguments[0]);
  if (math(e, 'max')) {
    const rest = [...e.arguments].filter((a) => !(num(a) <= 1
      && num(a) !== null));
    return rest.length === 1 && size(ctx, rest[0]);
  }
  if (!is(e, 'BinaryExpression')
    || e.operatorToken.kind !== K.AsteriskToken) return false;
  const pair = [[e.left, e.right], [e.right, e.left]];
  return pair.some(([a, b]) => dimension(bare(a)) && capped(ctx, b)) && 'cap';
}

const RATIO = /^(pixelRatio|dpr|resolution|devicePixelRatio)$/;
const RAW = /^(dpr|devicePixelRatio)$/;
const SETTERS = /^(setPixelRatio|setSize|setDrawingBufferSize)$/;

// Each rule answers 'cap' (a live proof), true (harmless) or false.
function setter(ctx, n) {
  const call = n.parent;
  if (!is(call, 'CallExpression') || call.expression !== n) return false;
  const [a, b, c] = call.arguments;
  if (n.name.text === 'setPixelRatio') {
    return call.arguments.length === 1 && capped(ctx, a) && 'cap';
  }
  const plain = [a, b].every((x) => x && size(ctx, x) === 'plain');
  return n.name.text === 'setSize' ? plain : plain && capped(ctx, c) && 'cap';
}

const SIDE = /^(width|height)$/;

// Ways to size a canvas that carry no `x.width =`: refused outright.
function sideWrite(n) {
  if (is(n, 'CallExpression')) {
    const name = n.expression.name?.text;
    if (name === 'setAttribute') return SIDE.test(n.arguments[0]?.text ?? '');
    return name === 'assign' && n.expression.expression.text === 'Object'
      && all(n, (p) => is(p, 'PropertyAssignment')
        && SIDE.test(p.name.text ?? '')).length > 0;
  }
  return false;
}

function write(ctx, n) {
  const left = bare(n.left);
  if (is(left, 'ArrayLiteralExpression')
    || is(left, 'ObjectLiteralExpression')) {
    return all(left, (p) => is(p, 'PropertyAccessExpression')
      && (SIDE.test(p.name.text) || RATIO.test(p.name.text))).length === 0;
  }
  if (!is(left, 'PropertyAccessExpression')) return true;
  const name = left.name.text;
  const plainOp = n.operatorToken.kind === K.EqualsToken;
  if (RATIO.test(name)) return plainOp && capped(ctx, n.right) && 'cap';
  if (!/^(width|height)$/.test(name)) return true;
  if (left.expression.name?.text === 'style') return true;
  const s = plainOp && size(ctx, n.right);
  return s === 'plain' ? true : s;
}

function option(ctx, n) {
  if (!RATIO.test(n.name.text ?? '')) return true;
  const value = is(n, 'ShorthandPropertyAssignment') ? n.name
    : n.initializer?.expression && is(n, 'JsxAttribute')
      ? n.initializer.expression : n.initializer;
  return !!value && capped(ctx, value) && 'cap';
}

function identifier(ctx, n) {
  const p = n.parent;
  const key = ['PropertyAssignment', 'ShorthandPropertyAssignment',
    'JsxAttribute'].some((k) => is(p, k)) && p.name === n;
  if (RAW.test(n.text)) return key;
  if (n.text !== 'pixelRatioCap') return true;
  return is(p, 'ImportSpecifier')
    || (is(p, 'CallExpression') && p.expression === n
      && resolve(n) === ctx.helper);
}

const assigns = (op) => op >= K.FirstAssignment && op <= K.LastAssignment;

function judge(ctx, n) {
  if (is(n, 'PropertyAccessExpression') && SETTERS.test(n.name.text)) {
    return setter(ctx, n);
  }
  if (sideWrite(n)) return false;
  if (is(n, 'ElementAccessExpression')) {
    const t = n.argumentExpression.text ?? '';
    return !(SETTERS.test(t) || RATIO.test(t));
  }
  if (is(n, 'BinaryExpression') && assigns(n.operatorToken.kind)) {
    return write(ctx, n);
  }
  if (is(n, 'PropertyAssignment') || is(n, 'JsxAttribute')
    || is(n, 'ShorthandPropertyAssignment')) return option(ctx, n);
  return is(n, 'Identifier') ? identifier(ctx, n) : true;
}

function helperImport(sf, rel) {
  const found = all(sf, (n) => is(n, 'ImportSpecifier')
    && n.name.text === 'pixelRatioCap' && !n.propertyName
    && !n.isTypeOnly);
  return found.find((s) => {
    const decl = s.parent.parent.parent;
    const from = decl.moduleSpecifier.text;
    return decl.importClause.phaseModifier !== K.TypeKeyword
      && !decl.importClause.isTypeOnly && from.startsWith('.')
      && `${path.posix.join(path.posix.dirname(rel), from)}.ts` === HELPER;
  });
}

function proves(sf, rel) {
  const helper = helperImport(sf, rel);
  const vars = all(sf, (n) => is(n, 'VariableDeclarationList')
    && !(sf.text.slice(n.pos, n.end).trim().search(/^var\b/)));
  if (!helper || vars.length) return false;
  const ctx = { helper };
  const live = reachability(sf);
  let proof = false;
  for (const n of all(sf)) {
    const verdict = judge(ctx, n);
    if (verdict === false) return false;
    if (verdict === 'cap' && live(n)) proof = true;
  }
  return proof && pauses(sf, rel, live);
}

/** The helper's highest answer, or Infinity when it cannot be read. */
export function helperMax(source, parse = withTree) {
  const max = parse(source, '.ts', (sf) => {
    const fn = all(sf, (n) => is(n, 'FunctionDeclaration')
      && n.name?.text === 'pixelRatioCap')[0];
    const returns = fn ? all(fn, (n) => is(n, 'ReturnStatement')) : [];
    const call = returns.length === 1 && bare(returns[0].expression);
    if (!call || !math(call, 'min') || call.arguments.length !== 2) return null;
    const [ratio, limit] = call.arguments;
    if (ratio.name?.text !== 'dpr') return null;
    const l = bare(limit);
    const both = is(l, 'ConditionalExpression')
      ? [num(l.whenTrue), num(l.whenFalse)] : [num(l)];
    return both.includes(null) ? null : Math.max(...both);
  });
  return max ?? Infinity;
}

/** True when the parsed file proves the helper caps its pixel ratio. */
export function capsByHelper({ rel, text },
  { helper = readHelper, parse = withTree } = {}) {
  const ext = path.extname(rel);
  if (!parse || !/^\.[cm]?[jt]sx?$/.test(ext)) return false;
  if (!text.includes('pixelRatioCap')) return false;
  if (helperMax(helper(), parse) > 2) return false;
  return parse(text, ext, (sf) => proves(sf, rel)) === true;
}
